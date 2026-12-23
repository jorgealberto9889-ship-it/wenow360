import type { ReactNode } from "react";

// Pantalla sencilla de aviso (página no encontrada, error).
export function MessagePage({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col justify-center px-5">
      <h1 className="text-[23px] font-extrabold text-[var(--navy)]">{title}</h1>
      <p className="mt-2 text-[14px] leading-normal text-[var(--muted)]">{text}</p>
      <div className="mt-6 flex flex-col gap-3">{children}</div>
    </main>
  );
}

export const primaryAction = "press rounded-full bg-[var(--blue)] py-4 text-center text-[15px] font-bold text-white";
export const secondaryAction = "press rounded-full border border-[var(--line)] bg-white py-4 text-center text-[15px] font-bold text-[var(--navy)]";
