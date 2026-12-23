// Avance del cuestionario guardado en la pestaña (sessionStorage), para no perderlo al recargar. Lleva datos de salud, así
// que nunca sale del dispositivo, vence pronto, se borra al terminar y no se guarda el correo ni el teléfono.
export const PROGRESS_KEY = "wn_avance";
const TTL_MS = 30 * 60 * 1000;

export type Progress<D> = {
  v: 1; at: number; slug: string;
  phase: "quiz" | "scan" | "contact";
  step: number; draft: D; scanToken: string | null;
  visit: string;
};

export function readProgress<D extends object>(raw: string | null, ctx: { slug: string; now: number; steps: number; empty: D; scanEnabled: boolean }): Progress<D> | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<Progress<D>> | null;
    if (!p || p.v !== 1 || p.slug !== ctx.slug || typeof p.at !== "number") return null;
    if (ctx.now - p.at > TTL_MS || p.at > ctx.now) return null;
    if (p.phase !== "quiz" && p.phase !== "scan" && p.phase !== "contact") return null;
    if (!Number.isInteger(p.step) || p.step! < 0 || p.step! >= ctx.steps) return null;
    if (typeof p.visit !== "string" || !p.visit) return null;
    if (!p.draft || typeof p.draft !== "object") return null;
    const draft = p.draft;
    // Si cambió el cuestionario entre versiones, un avance con otra forma no sirve.
    if (Object.keys(ctx.empty).some((k) => !(k in draft))) return null;
    return {
      v: 1, at: p.at, slug: p.slug, step: p.step!, draft, visit: p.visit,
      phase: p.phase === "scan" && !ctx.scanEnabled ? "contact" : p.phase,
      scanToken: typeof p.scanToken === "string" ? p.scanToken : null,
    };
  } catch {
    return null;
  }
}
