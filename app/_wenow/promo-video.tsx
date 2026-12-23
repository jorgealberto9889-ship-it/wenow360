"use client";

import { useRef, useState } from "react";
import { BRAND } from "@/lib/brand";
import { CheckIcon } from "./ui";

const SECONDS = 46;

// Video de presentación (vertical, con voz). No se reproduce solo ni se descarga hasta que la persona lo pide.
// Se genera en DESARROLLO/video-lanzamiento-360 (composición «Portada»).
export function PromoVideo({ onStart }: { onStart: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"idle" | "playing" | "ended">("idle");
  const play = () => {
    const v = ref.current;
    if (!v) return;
    if (v.ended) v.currentTime = 0;
    v.play().catch(() => {});
  };

  return (
    <section id="video" className="mx-auto w-full max-w-[1180px] scroll-mt-20 px-5 pt-16 lg:px-8 lg:pt-24">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <span className="text-[11.5px] font-bold tracking-[0.1em] text-[var(--blue)] uppercase">Conoce la herramienta</span>
          <h2 className="mt-3 text-[34px] leading-[1.08] font-extrabold tracking-[-0.03em] text-[var(--navy)] lg:text-[50px]">
            ¿Cómo está tu cuerpo <span className="text-[var(--blue)]">hoy</span>?
          </h2>
          <p className="mt-4 max-w-[520px] text-[15px] leading-[1.65] text-[#4d4749] lg:text-[16px]">
            En {SECONDS} segundos descubre cómo {BRAND.name} reúne tu energía, tu descanso, tu estrés y tu digestión en un solo resultado, con los productos que mejor encajan contigo.
          </p>
          <ul className="mt-6 grid gap-3 text-[14.5px] font-semibold text-[var(--navy)]">
            {["Gratis, en unos 3 minutos", "Desde tu celular, sin descargar nada", "Orientación de bienestar, no es un diagnóstico"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#f9e9f1] text-[var(--blue)]"><CheckIcon size={12} /></span>{t}
              </li>
            ))}
          </ul>
          <button type="button" onClick={onStart} className="press mt-8 rounded-full bg-[var(--navy)] px-7 py-3.5 text-[15px] font-bold text-white">
            Hacer mi análisis
          </button>
        </div>

        <div className="mx-auto w-full max-w-[330px]">
          <div className="rounded-[44px] bg-[#1c191b] p-2.5 shadow-[0_40px_80px_rgba(165,25,89,0.25)]">
            <div className="relative aspect-[9/16] overflow-hidden rounded-[35px] bg-[#0d0b0d]">
              <video
                ref={ref} className="size-full object-cover" preload="none" playsInline controls={state === "playing"}
                src="/assets/video/wenow-360-portada.mp4" poster="/assets/video/wenow-360-portada-poster.jpg"
                onPlay={() => setState("playing")} onEnded={() => setState("ended")}
                aria-label={`Video de presentación de ${BRAND.name}, con voz y subtítulos`}
              />
              {state === "idle" && (
                <button type="button" onClick={play} aria-label="Reproducir el video con sonido" className="group absolute inset-0 flex flex-col items-center justify-end gap-3 bg-[linear-gradient(180deg,transparent_55%,rgba(13,11,13,0.85))] pb-8">
                  <PlayIcon />
                  <span className="text-[13.5px] font-bold text-white">Ver el video · {SECONDS} s · con sonido</span>
                </button>
              )}
              {state === "ended" && (
                <div className="absolute inset-0 flex flex-col items-center justify-end gap-3 bg-[linear-gradient(180deg,transparent_45%,rgba(13,11,13,0.92)_78%)] px-5 pb-8">
                  <button type="button" onClick={onStart} className="press w-full rounded-full bg-[linear-gradient(90deg,var(--blue-bright),var(--blue))] px-5 py-3.5 text-[15px] font-bold text-white">Hacer mi análisis</button>
                  <button type="button" onClick={play} className="px-4 py-2 text-[13.5px] font-semibold text-white">Ver de nuevo</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const PlayIcon = () => (
  <span className="flex size-[72px] items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--blue-bright),var(--blue))] text-white shadow-[0_14px_34px_rgba(0,0,0,0.4)] transition-transform duration-300 group-hover:scale-105">
    <svg viewBox="0 0 24 24" className="ml-1 size-8" fill="currentColor" aria-hidden><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z" /></svg>
  </span>
);
