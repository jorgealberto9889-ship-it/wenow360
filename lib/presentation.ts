import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { distributorStoreUrl } from "./store";

// Presentación hablada de WeNow (sitio aparte). Cada distribuidor la comparte con ?s=<slug>.
// Cuando oportunidad.wenowglobal.com tenga su registro DNS, basta poner PRESENTATION_URL en Vercel.
export const PRESENTATION_URL = (process.env.PRESENTATION_URL || "https://oportunidad-wenow.vercel.app").replace(/\/$/, "");
export const presentationLink = (slug: string) => `${PRESENTATION_URL}/?s=${encodeURIComponent(slug)}`;

// Autorización para mostrar su WhatsApp en la presentación: queda con fecha en la bitácora y manda la más reciente.
// Sin registro (o si se borrara) no se muestra.
const ON = "presentation_whatsapp_on";
const OFF = "presentation_whatsapp_off";

export async function whatsappAuthorized(distributorId: number) {
  const [last] = await db
    .select({ action: schema.auditLogs.action })
    .from(schema.auditLogs)
    .where(and(eq(schema.auditLogs.entity, "distributors"), eq(schema.auditLogs.entityId, String(distributorId)), inArray(schema.auditLogs.action, [ON, OFF])))
    .orderBy(desc(schema.auditLogs.createdAt))
    .limit(1);
  return last?.action === ON;
}

export async function setWhatsappAuthorized(distributorId: number, on: boolean) {
  await db.insert(schema.auditLogs).values({
    actorId: String(distributorId), actorType: "distributor", action: on ? ON : OFF, entity: "distributors", entityId: String(distributorId),
  });
}

// Lo único que la presentación recibe de un distribuidor activo.
export async function presentationProfile(slug: string) {
  const [d] = await db
    .select({ id: schema.distributors.id, slug: schema.distributors.slug, nombre: schema.distributors.displayName, whatsapp: schema.distributors.whatsapp, storeUrl: schema.distributors.storeUrl })
    .from(schema.distributors)
    .where(and(eq(schema.distributors.slug, slug), eq(schema.distributors.active, true)))
    .limit(1);
  if (!d) return null;
  return {
    nombre: d.nombre,
    whatsapp: (await whatsappAuthorized(d.id)) ? d.whatsapp : "",
    registro: "", // Aún no hay un enlace de inscripción al Club por distribuidor.
    tienda: distributorStoreUrl(d.slug, d.storeUrl),
  };
}
