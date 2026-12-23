import "server-only";
import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import { db, schema } from "@/db";

// Contadores diarios para frenar abusos (escaneos con costo, evaluaciones automáticas, correos repetidos). Usan la misma
// tabla que Winnie. Nunca se guarda la IP ni el correo: solo una huella con hash.
export async function bump(key: string) {
  const [row] = await db
    .insert(schema.winnieUsage)
    .values({ key, count: 1 })
    .onConflictDoUpdate({
      target: schema.winnieUsage.key,
      set: { count: sql`${schema.winnieUsage.count} + 1`, updatedAt: sql`strftime('%Y-%m-%dT%H:%M:%fZ','now')` },
    })
    .returning({ count: schema.winnieUsage.count });
  return row.count;
}

export const fingerprint = (value: string) => createHash("sha256").update(`${process.env.SESSION_SECRET}|${value}`).digest("hex").slice(0, 24);

export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";

// Los topes son amplios a propósito: en un evento de WeNow decenas de personas comparten la misma red wifi.
const DAILY = { escaneo: 200, evaluacion: 300, correo: 20 } as const;

// Devuelve true si se puede continuar. Si la base falla, no se bloquea a nadie.
export async function withinLimit(kind: keyof typeof DAILY, value: string) {
  try {
    return (await bump(`l:${kind}:${new Date().toISOString().slice(0, 10)}:${fingerprint(value)}`)) <= DAILY[kind];
  } catch (e) {
    console.error("rate_limit_failed", { kind, name: (e as Error)?.name });
    return true;
  }
}
