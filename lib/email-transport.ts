import "server-only";
import { BRAND } from "./brand";

export type Message = { to: string; subject: string; html: string; text: string; idempotencyKey: string; tag: string; scheduledAt?: string };

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]!);

export async function sendViaResend(m: Message): Promise<{ ok: true; id: string | null } | { ok: false; error: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) return { ok: false, error: "Resend no está configurado (RESEND_API_KEY / RESEND_FROM_EMAIL)." };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": m.idempotencyKey },
      body: JSON.stringify({
        from: `${process.env.RESEND_FROM_NAME ?? BRAND.emailFromName} <${from}>`,
        to: [m.to],
        subject: m.subject,
        html: m.html,
        text: m.text,
        ...(process.env.RESEND_REPLY_TO ? { reply_to: process.env.RESEND_REPLY_TO } : {}),
        tags: [{ name: "source", value: "wenow360" }, { name: "message_type", value: m.tag }],
        ...(m.scheduledAt ? { scheduled_at: m.scheduledAt } : {}),
      }),
    });
    const body = (await res.json().catch(() => null)) as { id?: string; message?: string } | null;
    if (res.ok) return { ok: true, id: body?.id ?? null };
    return { ok: false, error: `Resend respondió ${res.status}: ${String(body?.message ?? "").slice(0, 200)}` };
  } catch (e) {
    return { ok: false, error: `Sin conexión con Resend: ${e instanceof Error ? e.message : "error desconocido"}` };
  }
}
