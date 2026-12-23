"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { answerBlocks, type ChatProduct } from "@/lib/chat-products";
import type { Sheet } from "@/lib/condition-guide";

// Con el teclado abierto, el iPhone no encoge la página: tapa la parte de abajo y desplaza lo demás. Aquí el chat se ajusta a
// la zona que de verdad se ve, para que el campo y el botón de enviar queden siempre sobre el teclado.
export function useChatViewport(open: boolean): { style: CSSProperties | undefined; keyboard: boolean } {
  const [area, setArea] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!open || !vv || !window.matchMedia("(max-width: 639px)").matches) return;
    const update = () => {
      // Si la persona amplió la pantalla con los dedos, no se mueve nada.
      const keyboard = vv.scale < 1.05 && window.innerHeight - vv.height > 120;
      setArea(keyboard ? { top: vv.offsetTop, height: vv.height } : null);
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    // La página de atrás no se desplaza mientras el chat está abierto.
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      document.body.style.overflow = overflow;
      setArea(null);
    };
  }, [open]);
  return { style: area ? { top: area.top, height: area.height, bottom: "auto" } : undefined, keyboard: area !== null };
}

// Al enviar se baja al final; cuando llega la respuesta se muestra desde su inicio, para leer las tarjetas en orden.
export function scrollChat(list: HTMLElement | null, toAnswer: boolean) {
  if (!list) return;
  const last = list.querySelector("[data-mensajes]")?.lastElementChild;
  const top = toAnswer && last ? list.scrollTop + last.getBoundingClientRect().top - list.getBoundingClientRect().top - 12 : list.scrollHeight;
  list.scrollTo({ top, behavior: "smooth" });
}

export const plain = (t: string) => t.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^\s*[*-]\s+/gm, "• ").replace(/[*#]/g, "");

type Actions = { onAsk?: (q: string) => void; storeHref?: (id: string) => string };
type Row = { product: ChatProduct; text?: string; ingredients?: string[]; details?: string[]; price?: string | null };

const BUBBLE = "max-w-[92%] self-start rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-[14px] leading-[1.5] whitespace-pre-line text-[#4a4547] ring-1 ring-[var(--line)]";
const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

// Un renglón por producto. Lo esencial a la vista; el modo de uso y los enlaces, al tocarlo.
function ProductRow({ product: p, text, ingredients, details, price, onAsk, storeHref }: Row & Actions) {
  const [open, setOpen] = useState(false);
  const action = "press rounded-full border-[1.5px] border-[#efc9da] bg-[#fbeef4] px-3 py-1.5 text-[12px] font-bold text-[var(--blue)]";
  return (
    <li>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-3 px-3 py-3 text-left">
        {p.imageUrl && (
          <span className="flex h-[72px] w-[60px] shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(160deg,#fbf4f7,#f6e6ed)]">
            <Image src={p.imageUrl} alt="" width={104} height={126} className="h-[62px] w-auto max-w-[52px] object-contain" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-extrabold text-[var(--navy)]">{p.name}</span>
          {ingredients && <span className="mt-0.5 block text-[12.5px] leading-[1.4] font-bold text-[var(--blue)]">{ingredients.map(capital).join(" · ")}</span>}
          {text && <span className="mt-1 block text-[13px] leading-[1.45] text-[#4a4547]">{text}</span>}
          {price && <span className="mt-1 block text-[12px] font-semibold text-[var(--muted)]">{price}</span>}
        </span>
        <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden className={`shrink-0 text-[var(--muted)] transition-transform ${open ? "rotate-180" : ""}`}><path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {ingredients && details && (
        <ul className="space-y-1.5 px-3 pb-3 text-[13px] leading-[1.45] text-[#4a4547]">
          {ingredients.map((ing, i) => <li key={ing} className="border-l-2 border-[#efc9da] pl-2.5"><strong className="text-[var(--blue)]">{capital(ing)}:</strong> {details[i]}</li>)}
        </ul>
      )}
      {open && (
        <div className="px-3 pb-3">
          <p className="text-[12.5px] leading-[1.5] text-[var(--muted)]"><strong className="text-[var(--navy)]">Cómo se toma:</strong> {p.usage}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {onAsk && <button type="button" onClick={() => onAsk(`Cuéntame más de ${p.name}`)} className={action}>Saber más</button>}
            {storeHref && <a href={storeHref(p.id)} target="_blank" rel="noopener noreferrer" aria-label={`Ver ${p.name} en la tienda`} className={action}>Ver en la tienda</a>}
          </div>
        </div>
      )}
    </li>
  );
}

function ProductList({ rows, price, ...actions }: { rows: Row[]; price?: string | null } & Actions) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-[var(--line)]">
      <ul className="divide-y divide-[var(--line)]">{rows.map((r) => <ProductRow key={r.product.id} {...r} {...actions} />)}</ul>
      {price && <p className="border-t border-[var(--line)] bg-[#fbf4f7] px-3 py-2 text-[12.5px] font-bold text-[var(--navy)]">{rows.some((r) => r.price) ? "Los demás: " : rows.length > 1 ? "Cada uno: " : "Precio: "}{price}</p>}
    </div>
  );
}

// Respuesta por padecimiento: resumen con el porqué y la ciencia, lista de productos, beneficios, consejos y siguiente paso, siempre en ese orden.
function SheetAnswer({ sheet, products, last, onAsk, onDraft, storeHref }: { sheet: Sheet; products: ChatProduct[]; last?: boolean; onDraft?: (t: string) => void } & Actions) {
  const rows = sheet.items.flatMap((i) => {
    const product = products.find((p) => p.id === i.id);
    return product ? [{ product, text: i.how, ingredients: i.ingredients, details: i.details, price: i.price }] : [];
  });
  const reply = "press rounded-full border-[1.5px] border-[var(--blue)] bg-white px-3 py-2 text-[12px] font-bold text-[var(--blue)]";
  return (
    <div className="flex flex-col gap-2.5">
      <div className={BUBBLE}>
        <p className="font-bold text-[var(--navy)]">{sheet.intro}</p>
        {sheet.why.map((w) => <p key={w} className="mt-2">{w}</p>)}
        {sheet.science.length > 0 && (
          <div className="mt-3 border-l-2 border-[var(--blue)] pl-3">
            <p className="text-[12.5px] font-extrabold text-[var(--blue)]">Lo que dice la ciencia</p>
            <ul className="mt-1 space-y-1.5 text-[13px] leading-[1.45]">{sheet.science.map((f) => <li key={f.name}><strong className="text-[var(--navy)]">{f.name}:</strong> {f.fact}</li>)}</ul>
          </div>
        )}
      </div>
      <ProductList rows={rows} price={sheet.price} onAsk={onAsk} storeHref={storeHref} />
      {sheet.benefits.length > 0 && (
        <div className="rounded-2xl bg-[linear-gradient(160deg,#fbf4f7,#f6e6ed)] px-4 py-3.5 ring-1 ring-[#efc9da]">
          <p className="text-[14px] font-extrabold text-[var(--navy)]">Beneficios que podrías notar</p>
          <ul className="mt-2 space-y-1.5 text-[13px] leading-[1.45] text-[#4a4547]">
            {sheet.benefits.map((b) => (
              <li key={b} className="flex gap-2">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="mt-[3px] shrink-0 text-[var(--blue)]"><path d="M2.5 7.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {b}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[12px] leading-[1.45] text-[var(--muted)]">{sheet.benefitsNote}</p>
        </div>
      )}
      {sheet.tips.length > 0 && (
        <div className="rounded-2xl bg-white px-4 py-3.5 ring-1 ring-[var(--line)]">
          <p className="text-[14px] font-extrabold text-[var(--navy)]">Consejos para tu día a día</p>
          <ol className="mt-2 space-y-2 text-[13px] leading-[1.45] text-[#4a4547]">
            {sheet.tips.map((t, i) => (
              <li key={t} className="flex gap-2.5">
                <span aria-hidden className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#fbeef4] text-[11px] font-extrabold text-[var(--blue)]">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
        </div>
      )}
      <p className="px-1 text-[11px] leading-[1.45] text-[#8a8587]">{sheet.note}</p>
      <div className={BUBBLE}>{sheet.ask}</div>
      {last && <div className="flex flex-wrap gap-1.5">
        {onAsk && sheet.options.map((o) => <button key={o} type="button" onClick={() => onAsk(o)} className={reply}>{o}</button>)}
        {onDraft && sheet.medication && <button type="button" onClick={() => onDraft("Tomo ")} className={reply}>Tomo un medicamento</button>}
      </div>}
    </div>
  );
}

// Respuesta de Winnie con productos: el texto en burbujas y los productos juntos en una lista con imagen.
export function RichAnswer({ content, products, sheet, last, onDraft, ...actions }: { content: string; products: ChatProduct[]; sheet?: Sheet | null; last?: boolean; onDraft?: (t: string) => void } & Actions) {
  if (sheet) return <SheetAnswer sheet={sheet} products={products} last={last} onDraft={onDraft} {...actions} />;
  const { blocks, rest } = answerBlocks(plain(content), products);
  // Los productos seguidos comparten una sola lista.
  const groups: (string | Row[])[] = [];
  for (const b of blocks) {
    const last = groups.at(-1);
    if (!b.product) groups.push(b.text);
    else if (Array.isArray(last)) last.push({ product: b.product, text: b.text });
    else groups.push([{ product: b.product, text: b.text }]);
  }
  if (rest.length) groups.push(rest.map((product) => ({ product })));
  return (
    <div className="flex flex-col gap-2.5">
      {groups.map((g, i) => (Array.isArray(g) ? <ProductList key={i} rows={g} {...actions} /> : <div key={i} className={BUBBLE}>{g}</div>))}
    </div>
  );
}
