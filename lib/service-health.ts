import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { esc, sendViaResend } from "./email-transport";
import { diagnosis, isDown, parseHealth, registerFailure, SERVICE_COPY, WATCHED, type Health, type WatchedService } from "./service-health-core";

// Estado de los servicios externos. Se guarda en owner_settings («salud:<servicio>») solo mientras hay fallas: cuando el
// servicio vuelve a responder, el renglón se borra. Nada de esto interrumpe la respuesta a la persona.
const keyOf = (s: WatchedService) => `salud:${s}`;
const appUrl = () => (process.env.APP_URL ?? "").replace(/\/$/, "");

async function read(service: WatchedService): Promise<Health | null> {
  const [row] = await db.select({ value: schema.ownerSettings.value }).from(schema.ownerSettings).where(eq(schema.ownerSettings.key, keyOf(service)));
  return parseHealth(row?.value);
}

export async function reportFailure(service: WatchedService, error: unknown) {
  // Una pregunta que el modelo decidió no contestar no es una caída.
  if (service === "winnie" && /sin respuesta \(/.test(String(error))) return;
  try {
    const { health, alert } = registerFailure(await read(service), error instanceof Error ? error.message : String(error), new Date());
    const value = JSON.stringify(health);
    await db
      .insert(schema.ownerSettings)
      .values({ key: keyOf(service), value })
      .onConflictDoUpdate({ target: schema.ownerSettings.key, set: { value, updatedAt: health.lastAt } });
    if (alert) await notifyOwners(service, health, "caida");
  } catch (e) {
    console.error("service_health_failed", { service, name: (e as Error)?.name });
  }
}

export async function reportSuccess(service: WatchedService) {
  try {
    const health = await read(service);
    if (!health) return;
    // Solo quien borra el renglón avisa, para no mandar dos correos si llegan dos respuestas a la vez.
    const gone = await db.delete(schema.ownerSettings).where(eq(schema.ownerSettings.key, keyOf(service))).returning({ key: schema.ownerSettings.key });
    if (gone.length && health.alertedAt) await notifyOwners(service, health, "recuperado");
  } catch (e) {
    console.error("service_health_failed", { service, name: (e as Error)?.name });
  }
}

export type Incident = Health & { service: WatchedService };

export async function activeIncidents(): Promise<Incident[]> {
  const rows = await db
    .select({ key: schema.ownerSettings.key, value: schema.ownerSettings.value })
    .from(schema.ownerSettings)
    .where(inArray(schema.ownerSettings.key, WATCHED.map(keyOf)));
  return WATCHED.flatMap((service) => {
    const health = parseHealth(rows.find((r) => r.key === keyOf(service))?.value);
    return health && isDown(health) ? [{ service, ...health }] : [];
  });
}

const when = (iso: string) => new Date(iso).toLocaleString("es-MX", { timeZone: "America/Mexico_City", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false });

// El aviso va solo a los dueños del desarrollo (super_admin): incluye el proveedor y la causa técnica.
async function notifyOwners(service: WatchedService, health: Health, kind: "caida" | "recuperado") {
  const owners = await db
    .select({ email: schema.adminUsers.email })
    .from(schema.adminUsers)
    .where(and(eq(schema.adminUsers.role, "super_admin"), eq(schema.adminUsers.active, true)));
  const { name, impact } = SERVICE_COPY[service];
  const down = kind === "caida";
  const subject = down ? `WeNow 360: falla en ${name}` : `WeNow 360: ${name} ya funciona`;
  const lines = down
    ? [`Falla desde el ${when(health.since)}. Intentos fallidos: ${health.failures}.`, impact, diagnosis(service, health.lastError), `Error técnico: ${health.lastError}`]
    : [`El servicio volvió a responder. Había fallado desde el ${when(health.since)}. Intentos fallidos: ${health.failures}.`];
  const link = appUrl() ? `${appUrl()}/admin/operacion` : null;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;background:#fbf6f8;padding:24px"><div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;padding:24px;color:#383838">
<h1 style="margin:0 0 12px;font-size:20px">${esc(subject.replace("WeNow 360: ", "").replace(/^./, (c) => c.toUpperCase()))}</h1>
${lines.map((l) => `<p style="margin:0 0 10px;font-size:14px;line-height:1.6;color:#4a4547">${esc(l)}</p>`).join("")}
${link ? `<a href="${esc(link)}" style="display:inline-block;margin-top:8px;background:#a51959;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:999px">Abrir Operación</a>` : ""}
</div></div>`;
  const text = [subject, "", ...lines, ...(link ? ["", link] : [])].join("\n");
  await Promise.all(
    owners.map(({ email }) =>
      sendViaResend({ to: email, subject, html, text, idempotencyKey: `salud-${service}-${kind}-${email}-${(health.alertedAt ?? health.since).slice(0, 13)}`, tag: "service_health" }).then((r) => {
        if (!r.ok) console.error("service_alert_email_failed", { service, error: r.error });
      }),
    ),
  );
}
