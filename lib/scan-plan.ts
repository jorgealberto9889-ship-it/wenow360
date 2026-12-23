// Plan contratado con Shen.AI. «completo» (Core, 500 €/mes, desde el 2026-12-23): pulso, variabilidad, respiración,
// índice de estrés y actividad parasimpática, todo medido; no se estima nada y lo que no se lea dice «Sin lectura».
// «basico» (plan gratuito): solo pulso; el motor agrega estimaciones (lib/engine/lifestyle.ts y pulse.ts) y los
// textos públicos solo prometen el pulso. Para cambiar de plan basta con este valor.
export type ScanPlan = "basico" | "completo";
export const SCAN_PLAN = "completo" as ScanPlan;
export const FULL_SCAN = SCAN_PLAN === "completo";
