// Tarjetas de producto del chat de Winnie: qué productos se muestran con imagen y en qué parte del mensaje van.
import type { Guide } from "./condition-guide";
import { excludedIn } from "./condition-guide";

export type ChatProduct = { id: string; name: string; imageUrl: string | null; usage: string };
export type Block = { product: ChatProduct; text: string } | { product: null; text: string };

const MAX_CARDS = 5;
// Formas cortas con las que se suele nombrar a un producto.
const SHORT: Record<string, string> = { endo: "ENDO", "active-burn": "Active Burn", "nutriday-red": "NutriDay Red", "nutriday-brown": "NutriDay Brown" };
const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const namesOf = (p: ChatProduct) => [p.name, ...(SHORT[p.id] ? [SHORT[p.id]] : [])];
const pattern = (p: ChatProduct) => `(?:${namesOf(p).map(escape).join("|")})`;

/** Ordena detalles de forma que el modelo a veces no respeta: el saludo repetido y la etiqueta «Nombre:». */
export function tidy(answer: string): string {
  const t = answer
    .replace(/^\s*¡(?:hola|qu[eé] tal|buen(?:os|as) \p{L}+)[^!\n]{0,40}!\s*/iu, "")
    .replace(/^[ \t*•-]*(?:nombre|producto):[ \t]*([^\n:]{2,40}?)[ \t]*(?::[ \t]*|\n+)/gimu, "$1: ")
    .trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : answer;
}

/** Productos que la respuesta sugiere, en orden de aparición. Los que solo se nombran para descartarlos no llevan tarjeta. */
export function productsInAnswer(answer: string, asked: string, guide: Guide | null, products: ChatProduct[]): ChatProduct[] {
  if (guide && guide.kind !== "plan") return [];
  const excluded = excludedIn(asked);
  const found: { p: ChatProduct; at: number }[] = [];
  for (const p of products) {
    if (excluded.has(p.id)) continue;
    for (const m of answer.matchAll(new RegExp(`(?<![\\p{L}\\d])${pattern(p)}(?![\\p{L}\\d])`, "giu"))) {
      const before = answer.slice(0, m.index).split(/[.!?\n;]/).at(-1)!;
      if (/(?<!\p{L})(no|ni|evita|evites|excepto|salvo|en lugar de|en vez de)(?!\p{L})/iu.test(before)) continue;
      found.push({ p, at: m.index });
      break;
    }
  }
  return found.sort((a, b) => a.at - b.at).slice(0, MAX_CARDS).map((f) => f.p);
}

/** Separa el mensaje: cada párrafo «Producto: …» se vuelve tarjeta y el resto queda como texto. */
export function answerBlocks(content: string, products: ChatProduct[]): { blocks: Block[]; rest: ChatProduct[] } {
  const pending = [...products];
  const blocks: Block[] = [];
  for (const line of content.split(/\n+/).map((l) => l.trim()).filter(Boolean)) {
    const i = pending.findIndex((p) => new RegExp(`^${pattern(p)}\\s*(?:\\([^)]*\\))?\\s*:`, "i").test(line));
    if (i >= 0) {
      const [product] = pending.splice(i, 1);
      const text = line.slice(line.indexOf(":") + 1).trim();
      blocks.push({ product, text: text.charAt(0).toUpperCase() + text.slice(1) });
      continue;
    }
    const last = blocks.at(-1);
    if (last && !last.product) last.text += `\n\n${line}`;
    else blocks.push({ product: null, text: line });
  }
  return { blocks, rest: pending };
}
