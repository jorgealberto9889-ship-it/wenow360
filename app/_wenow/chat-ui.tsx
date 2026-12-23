"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { answerBlocks, type ChatProduct } from "@/lib/chat-products";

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

type CardProps = { product: ChatProduct; text?: string; onAsk?: (q: string) => void; storeHref?: (id: string) => string };

function ProductCard({ product: p, text, onAsk, storeHref }: CardProps) {
  const [usage, setUsage] = useState(false);
  const action = "press rounded-full border-[1.5px] border-[#efc9da] bg-[#fbeef4] px-3 py-1.5 text-[12px] font-bold text-[var(--blue)]";
  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-[var(--line)] motion-safe:animate-[sheet_240ms_cubic-bezier(0.23,1,0.32,1)]">
      <div className="flex items-start gap-3">
        {p.imageUrl && (
          <span className="flex h-[92px] w-[76px] shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(160deg,#fbf4f7,#f6e6ed)]">
            <Image src={p.imageUrl} alt={p.name} width={120} height={146} className="h-[80px] w-auto max-w-[68px] object-contain" />
          </span>
        )}
        <div className="min-w-0 flex-1 self-center">
          <div className="text-[14.5px] font-extrabold text-[var(--navy)]">{p.name}</div>
          {text && <p className="mt-1 text-[13px] leading-[1.5] text-[#4a4547]">{text}</p>}
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <button type="button" onClick={() => setUsage((v) => !v)} aria-expanded={usage} className={action}>Cómo se toma</button>
        {onAsk && <button type="button" onClick={() => onAsk(`Cuéntame más de ${p.name}`)} className={action}>Saber más</button>}
        {storeHref && <a href={storeHref(p.id)} target="_blank" rel="noopener noreferrer" aria-label={`Ver ${p.name} en la tienda`} className={action}>Tienda</a>}
      </div>
      {usage && <p className="mt-2 text-[12.5px] leading-[1.5] text-[var(--muted)]">{p.usage}</p>}
    </div>
  );
}

// Respuesta de Winnie con productos: el texto en burbujas y cada producto en su tarjeta con imagen.
export function RichAnswer({ content, products, ...actions }: { content: string; products: ChatProduct[] } & Pick<CardProps, "onAsk" | "storeHref">) {
  const { blocks, rest } = answerBlocks(plain(content), products);
  return (
    <div className="flex flex-col gap-2">
      {blocks.map((b, i) =>
        b.product ? (
          <ProductCard key={i} product={b.product} text={b.text} {...actions} />
        ) : (
          <div key={i} className="max-w-[88%] self-start rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-[13.5px] leading-[1.5] whitespace-pre-line text-[#4a4547] ring-1 ring-[var(--line)]">{b.text}</div>
        ),
      )}
      {rest.map((p) => <ProductCard key={p.id} product={p} {...actions} />)}
    </div>
  );
}
