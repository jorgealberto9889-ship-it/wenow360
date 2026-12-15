"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type Row = { label: string; amount: string; note: string };

// Ventana de pago en primer plano. Sale cada vez que se abre una pantalla del panel mientras haya mensualidades
// vencidas; se puede cerrar (X, «Recordármelo después» o Esc) y vuelve a salir en la siguiente pantalla. Desaparece
// sola cuando el pago queda registrado, porque el servidor deja de mandarla.
export function PaymentModal({ title, rows, total, payAction, payLink, ownerPreview = false }: { title: string; rows: Row[]; total: string; payAction?: () => Promise<void>; payLink?: string; ownerPreview?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, [pathname]);

  const close = () => ref.current?.close();
  const pay = "press flex w-full items-center justify-center gap-2 rounded-full bg-[var(--blue)] px-5 py-3.5 text-[14px] font-bold text-white shadow-[0_10px_24px_rgba(165,25,89,0.28)]";

  return (
    <dialog
      ref={ref}
      aria-labelledby="pago-titulo"
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto w-[calc(100%-2rem)] max-w-[440px] rounded-[28px] bg-white p-0 text-[var(--navy)] shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop:bg-[rgba(30,24,27,0.55)] backdrop:backdrop-blur-[3px]"
    >
      {ownerPreview && (
        <p className="rounded-t-[28px] bg-[var(--navy)] px-6 py-2.5 pr-14 text-[11.5px] font-semibold text-white sm:px-7">Vista del cliente: así la ve el equipo de WeNow en cada pantalla mientras haya meses vencidos.</p>
      )}
      <div className="relative px-6 pt-7 pb-6 sm:px-7">
        <button type="button" onClick={close} aria-label="Cerrar" className="press absolute top-4 right-4 flex size-9 items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--navy)]">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>

        <span className="flex size-12 items-center justify-center rounded-2xl bg-[#fde8e6] text-[#b42318]">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3 10h18M7 15h3" /></svg>
        </span>
        <h2 id="pago-titulo" className="mt-4 pr-8 text-[21px] leading-tight font-extrabold">{title}</h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#4a4547]">Es la mensualidad de los servicios de WeNow 360: escaneo, Winnie, voz y correos. Tu servicio sigue activo mientras regularizas tu pago.</p>

        <ul className="mt-5 divide-y divide-[#f0eaed] rounded-2xl border border-[#f0eaed]">
          {rows.map((r) => (
            <li key={r.label} className="flex items-center justify-between gap-3 px-4 py-3">
              <span>
                <span className="block text-[13.5px] font-semibold">{r.label}</span>
                <span className="block text-[11.5px] text-[#b42318]">{r.note}</span>
              </span>
              <span className="text-[14px] font-bold">{r.amount}</span>
            </li>
          ))}
          <li className="flex items-center justify-between gap-3 bg-[var(--bg)] px-4 py-3 rounded-b-2xl">
            <span className="text-[13.5px] font-bold">Total</span>
            <span className="text-[20px] font-extrabold">{total}</span>
          </li>
        </ul>

        <div className="mt-6 grid gap-2.5">
          {payAction ? (
            <form action={payAction}>
              <button type="submit" autoFocus className={pay}>Pagar {total} con Mercado Pago →</button>
            </form>
          ) : payLink ? (
            <a href={payLink} target="_blank" rel="noopener noreferrer" autoFocus className={pay}>Pagar {total} →</a>
          ) : (
            <p className="rounded-xl bg-[var(--bg)] px-3 py-2.5 text-center text-[12px] leading-snug text-[var(--muted)]">Pide tu enlace de pago a Órbita Digital.</p>
          )}
          <button type="button" onClick={close} className="press rounded-full px-5 py-2.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--navy)]">Recordármelo después</button>
        </div>
        {payAction && <p className="mt-3 text-center text-[11px] text-[var(--muted)]">Tu pago se registra solo en cuanto Mercado Pago lo confirma.</p>}
      </div>
    </dialog>
  );
}
