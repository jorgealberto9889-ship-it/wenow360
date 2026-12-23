// Vigilancia de los servicios externos: decide cuándo una falla merece aviso. Lógica pura (sin base de datos ni correo)
// para poder probarla; lib/service-health.ts la conecta con la base y con los avisos.

export const WATCHED = ["escaneo", "winnie", "voz", "correo"] as const;
export type WatchedService = (typeof WATCHED)[number];

export type Health = {
  failures: number; // fallas seguidas desde la última vez que respondió
  since: string; // primera falla de la racha
  lastAt: string;
  lastError: string;
  alertedAt: string | null; // último aviso enviado en esta racha
};

// Fallas pasajeras (red, saturación) solo cuentan si se repiten; las de licencia, clave o pago no se arreglan solas.
const CONSECUTIVE = 3;
const REPEAT_ALERT_MS = 24 * 60 * 60 * 1000;
const PERMANENT = /(?:^|\D)(401|402|403|409)(?:\D|$)/;
// Google contesta 400 (no 401) cuando la clave no sirve.
const BAD_KEY = /(?:^|\D)(401|403)(?:\D|$)|api key not valid|api key expired/i;
export const isPermanent = (error: string) => PERMANENT.test(error) || BAD_KEY.test(error);

export const isDown = (h: Health) => h.failures >= CONSECUTIVE || isPermanent(h.lastError);

export function registerFailure(prev: Health | null, error: string, now: Date): { health: Health; alert: boolean } {
  const at = now.toISOString();
  const health: Health = {
    failures: (prev?.failures ?? 0) + 1,
    since: prev?.since ?? at,
    lastAt: at,
    lastError: error.slice(0, 200),
    alertedAt: prev?.alertedAt ?? null,
  };
  const due = !health.alertedAt || now.getTime() - Date.parse(health.alertedAt) >= REPEAT_ALERT_MS;
  const alert = isDown(health) && due;
  return { health: alert ? { ...health, alertedAt: at } : health, alert };
}

export function parseHealth(value: string | null | undefined): Health | null {
  if (!value) return null;
  try {
    const h = (JSON.parse(value) ?? {}) as Partial<Health>;
    if (typeof h.failures !== "number" || typeof h.since !== "string" || typeof h.lastAt !== "string") return null;
    return { failures: h.failures, since: h.since, lastAt: h.lastAt, lastError: String(h.lastError ?? ""), alertedAt: h.alertedAt ?? null };
  } catch {
    return null;
  }
}

export const SERVICE_COPY: Record<WatchedService, { name: string; impact: string }> = {
  escaneo: { name: "Escaneo facial", impact: "Las personas pueden terminar su evaluación, pero sin mediciones de la cámara." },
  winnie: { name: "Winnie, asistente con IA", impact: "Winnie no está contestando preguntas." },
  voz: { name: "Narración con voz", impact: "El resultado se ve completo, pero no se puede escuchar." },
  correo: { name: "Correos automáticos", impact: "Los resultados y los avisos a los asesores no se están enviando." },
};

// Qué revisar según el error. Solo lo ve el dueño del desarrollo.
export function diagnosis(service: WatchedService, error: string): string {
  if (service === "escaneo" && /409/.test(error)) return "Shen.AI no encuentra una licencia disponible: revisa en su panel que el plan esté activo y que queden escaneos.";
  if (BAD_KEY.test(error)) return "El proveedor rechaza la clave: revisa que siga vigente en Vercel y en la cuenta del proveedor.";
  if (/(?:^|\D)402(?:\D|$)/.test(error)) return "El proveedor pide un pago: revisa la facturación de la cuenta.";
  if (/(?:^|\D)429(?:\D|$)/.test(error)) return "Se alcanzó el límite de uso del proveedor: revisa el cupo de la cuenta.";
  return "Revisa el estado del proveedor y los registros en Vercel.";
}
