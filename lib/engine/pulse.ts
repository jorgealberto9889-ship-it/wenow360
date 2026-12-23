import { classifyBreath, type BiometricReading, type QualitativeReading } from "./biometrics";

// Aproximaciones a partir del pulso, para cuando el plan de Shen.AI no entrega respiración ni actividad
// parasimpática. Son orientativas: se muestran siempre como «estimado», no puntúan en el índice WeNow y no cambian
// las recomendaciones. Los tiempos entre latidos solo llegan si la licencia incluye datos en bruto; se usan los de
// getMeasurementResults() tal como los entrega la librería. Los cortes son una propuesta de WeNow, no clínicos.
export type PulseDetail = { rmssdMs: number | null; breathBpm: number | null };
export type BodyEstimates = {
  calm: { label: "Alta" | "Media" | "Baja"; source: "beats" | "pulse"; context: string } | null;
  breath: { bpm: number; source: "beats" | "guided"; reading: QualitativeReading } | null;
};

const NONE: PulseDetail = { rmssdMs: null, breathBpm: null };
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;

// Se ejecuta en el teléfono: al servidor solo viajan los dos valores calculados, no los latidos.
export function analyzeBeats(durationsMs: number[] | null | undefined): PulseDetail {
  const all = (durationsMs ?? []).filter((d) => Number.isFinite(d));
  if (all.length < 30) return NONE;
  const median = [...all].sort((a, b) => a - b)[Math.floor(all.length / 2)];
  const ok = all.map((d) => d >= 300 && d <= 2000 && Math.abs(d - median) <= median * 0.3);
  if (ok.filter(Boolean).length < all.length * 0.85) return NONE; // demasiados latidos mal leídos

  const diffs = all.flatMap((d, i) => (i > 0 && ok[i] && ok[i - 1] ? [(d - all[i - 1]) ** 2] : []));
  const rmssdMs = diffs.length >= 20 ? Math.round(Math.sqrt(mean(diffs)) * 10) / 10 : null;
  return { rmssdMs, breathBpm: breathFromBeats(all.map((d, i) => (ok[i] ? d : median))) };
}

// Al inhalar el pulso se acelera un poco y al exhalar baja (arritmia sinusal respiratoria). Se busca ese vaivén entre
// 6 y 30 ciclos por minuto; si ninguna frecuencia destaca con claridad, no se estima nada.
function breathFromBeats(durations: number[]): number | null {
  let clock = 0;
  const t = durations.map((d) => (clock += d / 1000));
  const total = clock;
  if (total < 40) return null;
  const mt = mean(t);
  const md = mean(durations);
  const slope = t.reduce((s, x, i) => s + (x - mt) * (durations[i] - md), 0) / t.reduce((s, x) => s + (x - mt) ** 2, 0);
  const y = durations.map((d, i) => (d - md - slope * (t[i] - mt)) * (0.5 - 0.5 * Math.cos((2 * Math.PI * t[i]) / total)));
  const spectrum: { bpm: number; power: number }[] = [];
  const top = Math.min(30, 30000 / md); // con un dato por latido no se distingue nada más rápido que la mitad del pulso
  for (let bpm = 6; bpm <= top; bpm += 0.5) {
    const w = (2 * Math.PI * bpm) / 60;
    const re = y.reduce((s, v, i) => s + v * Math.cos(w * t[i]), 0);
    const im = y.reduce((s, v, i) => s + v * Math.sin(w * t[i]), 0);
    spectrum.push({ bpm, power: re * re + im * im });
  }
  const peak = spectrum.reduce((a, b) => (b.power > a.power ? b : a));
  const sum = spectrum.reduce((s, p) => s + p.power, 0);
  const near = spectrum.filter((p) => Math.abs(p.bpm - peak.bpm) <= 2).reduce((s, p) => s + p.power, 0);
  if (!(sum > 0) || near / sum < 0.55 || peak.bpm <= 6.5 || peak.bpm >= top - 0.5) return null;
  return Math.round(peak.bpm);
}

// Respiración guiada: la persona toca al iniciar cada inhalación. `taps` en milisegundos.
export const BREATH_RANGE = [4, 40] as const;
export function breathFromTaps(taps: number[]): number | null {
  if (taps.length < 3) return null;
  const bpm = Math.round(((taps.length - 1) * 60000) / (taps[taps.length - 1] - taps[0]));
  return bpm >= BREATH_RANGE[0] && bpm <= BREATH_RANGE[1] ? bpm : null;
}

export function describeEstimates(bio: BiometricReading | null, detail: PulseDetail | null, guidedBreathBpm: number | null): BodyEstimates | null {
  const hr = bio?.values.heartRateBpm ?? null;
  const rmssd = detail?.rmssdMs ?? null;
  let calm: BodyEstimates["calm"] = null;
  if (bio && bio.values.parasympatheticActivity === null && (rmssd !== null || hr !== null)) {
    const label = rmssd !== null ? (rmssd >= 42 ? "Alta" : rmssd >= 20 ? "Media" : "Baja") : hr! <= 65 ? "Alta" : hr! <= 80 ? "Media" : "Baja";
    calm = {
      label, source: rmssd !== null ? "beats" : "pulse",
      context: label === "Alta" ? "Tu pulso sugiere que tu cuerpo estaba en un momento de calma."
        : label === "Media" ? "Tu pulso sugiere un punto intermedio entre activación y calma."
        : "Tu pulso sugiere que tu cuerpo estaba más activo que en calma. Unos minutos de respiración lenta pueden ayudarte.",
    };
  }
  const bpm = bio?.values.respiratoryRateBpm != null ? null : (guidedBreathBpm ?? detail?.breathBpm ?? null);
  const reading = classifyBreath(bpm);
  const breath = bpm !== null && reading ? { bpm, source: guidedBreathBpm !== null ? ("guided" as const) : ("beats" as const), reading } : null;
  return calm || breath ? { calm, breath } : null;
}
