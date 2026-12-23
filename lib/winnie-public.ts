import "server-only";
import { bump, fingerprint } from "./rate-limit";

// Winnie en la portada responde sin conocer a la persona, así que no hay evaluación a la cual atarla.
// Para controlar el costo del modelo se limitan las preguntas por visitante y en total, por día.
const num = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
const VISITOR_DAILY = () => num(process.env.WINNIE_VISITOR_DAILY, 20);
const GLOBAL_DAILY = () => num(process.env.WINNIE_GLOBAL_DAILY, 1500);

export async function takeWinnieTurn(ip: string): Promise<"ok" | "visitor" | "global"> {
  const day = new Date().toISOString().slice(0, 10);
  if ((await bump(`v:${day}:${fingerprint(ip)}`)) > VISITOR_DAILY()) return "visitor";
  if ((await bump(`g:${day}`)) > GLOBAL_DAILY()) return "global";
  return "ok";
}
