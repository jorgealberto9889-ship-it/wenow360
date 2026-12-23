import type { Answers } from "./answers";
import { breathScore, heartScore, type BiometricReading, type WellnessSummary } from "./biometrics";

// Nivel de estrés percibido y recuperación, calculados SOLO con lo que la persona respondió. No son mediciones del
// cuerpo: donde se muestren deben decir «según tus respuestas». La variabilidad cardiaca (ms) y la actividad
// parasimpática (%) no se estiman, porque no se pueden conocer con un cuestionario.
// No cambian las recomendaciones: esas mismas respuestas ya puntúan en el motor.
// Los pesos son una propuesta de WeNow, no una escala clínica validada.
export type LifestyleLevel<L extends string> = { score: number; label: L; context: string; factors: string[] };
export type LifestyleReading = {
  stress: LifestyleLevel<"Bajo" | "Moderado" | "Alto">; // 0–10, más es más estrés
  recovery: LifestyleLevel<"Buena" | "Intermedia" | "Baja">; // 0–100, más es mejor
  wellness: WellnessSummary;
};

const FREQUENCY = ["", "a veces", "seguido", "muy seguido"];
const round1 = (n: number) => Math.round(n * 10) / 10;

function perceivedStress(a: Answers): LifestyleReading["stress"] {
  const m = a.metrics;
  const short = a.sleepHours === "under-5" ? 0.7 : a.sleepHours === "5-6" ? 0.35 : 0;
  const score = round1(Math.min(10, m.stress * 2.2 + m.sleep * 0.6 + m.energy * 0.3 + short));
  const factors = [
    m.stress > 0 && `Tensión o dificultad para relajarte: ${FREQUENCY[m.stress]}`,
    m.sleep > 0 && `Dificultad para descansar: ${FREQUENCY[m.sleep]}`,
    m.energy > 0 && `Cansancio: ${FREQUENCY[m.energy]}`,
    short > 0 && (a.sleepHours === "under-5" ? "Duermes menos de 5 horas" : "Duermes de 5 a 6 horas"),
  ].filter((x): x is string => Boolean(x));
  if (score >= 6.5) return { score, factors, label: "Alto", context: "Lo que nos contaste habla de una tensión frecuente. Empieza por pausas cortas y una rutina de descanso; si te rebasa, busca apoyo profesional." };
  if (score >= 3.5) return { score, factors, label: "Moderado", context: "Hay tensión en tu día a día. Pequeñas pausas y dormir mejor suelen ayudar." };
  return { score, factors, label: "Bajo", context: "Por lo que nos contaste, la tensión no domina tu día a día. Conserva lo que ya te funciona." };
}

function recovery(a: Answers): LifestyleReading["recovery"] {
  const m = a.metrics;
  const sleep = a.sleepHours === "under-5" ? 30 : a.sleepHours === "5-6" ? 15 : 0;
  const score = 100 - sleep - m.sleep * 9 - m.stress * 5 - m.energy * 3
    - (a.activityLevel === "sedentary" ? 7 : 0) - (a.tobacco === "current" ? 6 : 0) - (a.alcohol === "frequent" ? 6 : 0);
  const factors = [
    sleep > 0 && (a.sleepHours === "under-5" ? "Duermes menos de 5 horas" : "Duermes de 5 a 6 horas"),
    m.sleep > 0 && `Dificultad para descansar: ${FREQUENCY[m.sleep]}`,
    m.stress > 0 && `Tensión: ${FREQUENCY[m.stress]}`,
    m.energy > 0 && `Cansancio: ${FREQUENCY[m.energy]}`,
    a.activityLevel === "sedentary" && "Pasas gran parte del día sentad@",
    a.tobacco === "current" && "Fumas actualmente",
    a.alcohol === "frequent" && "Tomas alcohol varias veces por semana",
  ].filter((x): x is string => Boolean(x));
  if (score >= 75) return { score, factors, label: "Buena", context: "Tus hábitos favorecen que tu cuerpo descanse y se reponga." };
  if (score >= 50) return { score, factors, label: "Intermedia", context: "Tu cuerpo se repone, pero hay hábitos que le restan. El sueño es el mejor lugar para empezar." };
  return { score, factors, label: "Baja", context: "Varios de tus hábitos dificultan que te repongas. Elige uno solo para empezar, de preferencia el sueño." };
}

export function describeLifestyle(a: Answers, bio: BiometricReading | null): LifestyleReading {
  const stress = perceivedStress(a);
  const rec = recovery(a);
  const hr = bio?.values.heartRateBpm ?? null;
  const rr = bio?.values.respiratoryRateBpm ?? null;
  // Índice WeNow cuando el escaneo no trae índice de estrés: promedia lo medido con lo que respondió la persona.
  const parts = [
    ...(hr !== null ? [{ score: heartScore(hr), ok: hr >= 60 && hr <= 100 }] : []),
    ...(rr !== null ? [{ score: breathScore(rr), ok: rr >= 12 && rr <= 20 }] : []),
    { score: Math.round(100 - stress.score * 10), ok: stress.label === "Bajo" },
    { score: rec.score, ok: rec.label === "Buena" },
  ];
  const score = Math.round(parts.reduce((s, p) => s + p.score, 0) / parts.length);
  const [label, message]: [WellnessSummary["label"], string] =
    score >= 80 ? ["Óptimo", "Tus respuestas muestran una buena base. Mantén tus hábitos."]
    : score >= 60 ? ["Bueno", "Tienes una buena base y espacio para cuidarte un poco más."]
    : ["A cuidar", "Hay áreas que piden atención. Un cambio pequeño y constante es buen comienzo."];
  return { stress, recovery: rec, wellness: { score, label, message, inRange: parts.filter((p) => p.ok).length, total: parts.length } };
}
