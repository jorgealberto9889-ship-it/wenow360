// Plan contratado con Shen.AI. Con «basico» (plan gratuito) la página solo promete el pulso; el estrés y la
// recuperación se calculan con las respuestas del cuestionario (lib/engine/lifestyle.ts). Si se contrata un plan con
// variabilidad, respiración, índice de estrés y actividad parasimpática, basta con cambiarlo a «completo».
export type ScanPlan = "basico" | "completo";
export const SCAN_PLAN = "basico" as ScanPlan;
export const FULL_SCAN = SCAN_PLAN === "completo";
