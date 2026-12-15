// Lógica pura del cobro con Mercado Pago (sin red ni base de datos) para poder probarla.
import { createHmac, timingSafeEqual } from "node:crypto";

// Cada cobro lleva la referencia «wenow-AAAA-MM» (un mes) o «wenow-AAAA-MM_AAAA-MM» (varios meses atrasados en un
// solo pago); así el pago se asocia solo a los meses que corresponden.
export const externalReference = (periodKeys: string | string[]) => `wenow-${[periodKeys].flat().join("_")}`;

const PERIOD = /^\d{4}-(?:0[1-9]|1[0-2])$/;
export function parseExternalReference(ref: unknown): string[] | null {
  const m = /^wenow-(.+)$/.exec(String(ref ?? ""));
  if (!m) return null;
  const keys = m[1].split("_");
  if (!keys.length || keys.length > 24 || !keys.every((k) => PERIOD.test(k)) || new Set(keys).size !== keys.length) return null;
  return keys;
}

// Firma de las notificaciones (webhooks) de Mercado Pago: x-signature = "ts=…,v1=…". El v1 es un HMAC-SHA256 de
// "id:<data.id>;request-id:<x-request-id>;ts:<ts>;" con la clave secreta del webhook.
export function verifySignature(o: { xSignature: string | null; xRequestId: string | null; dataId: string | null; secret: string }) {
  if (!o.xSignature || !o.secret || !o.dataId) return false;
  const parts = Object.fromEntries(o.xSignature.split(",").map((p) => p.trim().split("=", 2) as [string, string]));
  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;
  const id = /^[a-z0-9]+$/i.test(o.dataId) ? o.dataId.toLowerCase() : o.dataId;
  const manifest = `id:${id};${o.xRequestId ? `request-id:${o.xRequestId};` : ""}ts:${ts};`;
  const expected = createHmac("sha256", o.secret).update(manifest).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(v1);
  return a.length === b.length && timingSafeEqual(a, b);
}

export type MpPayment = {
  id: number | string;
  status: string; // approved, pending, rejected, refunded, charged_back, …
  status_detail?: string;
  external_reference?: string | null;
  transaction_amount?: number;
  currency_id?: string;
  date_approved?: string | null;
  payment_method_id?: string;
};

export type PaymentDecision =
  | { action: "registrar"; periodKeys: string[]; amountMxn: number; paidAt: string; reference: string; method: string }
  | { action: "revertir"; reference: string }
  | { action: "ignorar"; reason: string };

// Decide qué hacer con un pago consultado a Mercado Pago. Solo se registra un pago aprobado, en pesos, de los meses
// que indica la referencia y por al menos el monto del plan por cada mes.
export function decidePayment(p: MpPayment, expectedMxn: number): PaymentDecision {
  const reference = `mp:${p.id}`;
  if (p.status === "refunded" || p.status === "charged_back") return { action: "revertir", reference };
  if (p.status !== "approved") return { action: "ignorar", reason: `estado ${p.status}` };
  const periodKeys = parseExternalReference(p.external_reference);
  if (!periodKeys) return { action: "ignorar", reason: "referencia desconocida" };
  if ((p.currency_id ?? "MXN") !== "MXN") return { action: "ignorar", reason: "moneda distinta de MXN" };
  const amount = Number(p.transaction_amount ?? 0);
  if (!(amount > 0) || amount + 0.01 < expectedMxn * periodKeys.length) return { action: "ignorar", reason: "monto menor al plan" };
  return { action: "registrar", periodKeys, amountMxn: amount, paidAt: p.date_approved ?? new Date().toISOString(), reference, method: "Mercado Pago" };
}
