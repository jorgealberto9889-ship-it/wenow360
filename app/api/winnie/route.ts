import { after } from "next/server";
import { z } from "zod";
import { askedText, askGemini, assistantEnabled, cardsFor, guideFor, MAX_MESSAGE_CHARS, publicSystemPrompt } from "@/lib/assistant";
import { tidy } from "@/lib/chat-products";
import { checkedAnswer, directAnswer, sheetOf } from "@/lib/condition-guide";
import { getPublicDistributor } from "@/lib/distributors";
import { clientIp } from "@/lib/rate-limit";
import { takeWinnieTurn } from "@/lib/winnie-public";
import { reportFailure, reportSuccess } from "@/lib/service-health";

const bodySchema = z.object({
  message: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
  // El historial viaja desde el navegador: no se guarda nada en el servidor.
  history: z.array(z.object({ role: z.enum(["user", "model"]), content: z.string().max(4000) })).max(8).default([]),
  distributor: z.string().max(80).default(""),
});

// Chat público de Winnie en la portada. No recibe ni guarda datos personales ni conversaciones.
export async function POST(request: Request) {
  if (!assistantEnabled()) return Response.json({ error: "Winnie no está disponible por ahora." }, { status: 404 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Escribe tu pregunta (máximo 500 caracteres)." }, { status: 422 });

  const turn = await takeWinnieTurn(clientIp(request));
  if (turn !== "ok") {
    return Response.json(
      {
        error:
          turn === "visitor"
            ? "Llegaste al límite de preguntas de hoy. Haz tu evaluación gratuita o escríbele a tu asesor por WhatsApp para seguir."
            : "Winnie está recibiendo muchas preguntas en este momento. Intenta de nuevo más tarde o escríbele a tu asesor por WhatsApp.",
      },
      { status: 429 },
    );
  }

  const distributor = await getPublicDistributor(parsed.data.distributor || "wenow");
  // El modelo exige empezar con el usuario y alternar turnos: se descarta lo que no encaje (p. ej. una respuesta con error).
  const turns: { role: "user" | "model"; content: string }[] = [];
  for (const t of [...parsed.data.history, { role: "user" as const, content: parsed.data.message }]) {
    const last = turns.at(-1);
    if (!last && t.role === "model") continue;
    if (last?.role === t.role) last.content += `\n${t.content}`;
    else turns.push({ ...t });
  }
  try {
    const guide = await guideFor(turns);
    const prompt = () => publicSystemPrompt(distributor.displayName, turns.map((t) => t.content).join(" "), askedText(turns), guide);
    // La lista por padecimiento y las urgencias salen de los datos: siempre con el mismo orden y al instante.
    const direct = directAnswer(guide);
    const answer = direct ?? checkedAnswer(tidy(await askGemini(await prompt(), turns, "winnie_publico")), guide);
    if (!direct) after(() => reportSuccess("winnie"));
    return Response.json({ answer, products: await cardsFor(answer, turns, guide), sheet: direct && guide ? sheetOf(guide) : null });
  } catch (e) {
    after(() => reportFailure("winnie", e));
    console.error("winnie_public_failed", { message: (e as Error).message });
    return Response.json({ error: "No pude responder en este momento. Intenta de nuevo en un momento." }, { status: 502 });
  }
}
