"use client";

import { useRef, useState } from "react";
import { BRAND } from "@/lib/brand";

// Video horizontal sobre la tecnología rPPG (con voz y subtítulos). No se reproduce solo ni se descarga hasta que la
// persona lo pide. Se genera en DESARROLLO/video-lanzamiento-360 (composición «Tecno»).
// Ojo: el video presenta los cinco indicadores del plan «completo» (lib/scan-plan.ts); con «basico» habría que cambiarlo.
// La certificación CE Clase IIa solo viene en el plan Enterprise de Shen.AI, no en el que usa WeNow 360 (Core).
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
      <div className="mx-auto max-w-[760px] text-center">
        <h2 className="text-[34px] leading-[1.08] font-extrabold tracking-[-0.03em] text-[var(--navy)] lg:text-[50px]">
          La cámara ve <span className="text-[var(--blue)]">lo que tú no ves</span>
        </h2>
        <p className="mx-auto mt-4 max-w-[600px] text-[15px] leading-[1.65] text-[#4d4749] lg:text-[17px]">
          Conoce en un minuto la tecnología rPPG: cómo {BRAND.name} mide cinco indicadores en tu rostro y los une a tus respuestas para darte un resultado.
        </p>
      </div>

      <div className="relative mx-auto mt-8 aspect-video w-full max-w-[1040px] overflow-hidden rounded-[20px] bg-[#0d0b0d] shadow-[0_34px_70px_rgba(165,25,89,0.22)] lg:mt-10 lg:rounded-[32px]">
        <video
          ref={ref} className="size-full object-cover" preload="none" playsInline controls={state === "playing"}
          src="/assets/video/wenow-360-tecnologia.mp4" poster="/assets/video/wenow-360-tecnologia-poster.jpg"
          onPlay={() => setState("playing")} onEnded={() => setState("ended")}
          aria-label={`Video sobre la tecnología de ${BRAND.name}, con voz y subtítulos`}
        />
        {state === "idle" && (
          <button type="button" onClick={play} aria-label="Reproducir el video con sonido" className="group absolute inset-0 flex items-end bg-[linear-gradient(180deg,transparent_50%,rgba(13,11,13,0.8))] p-3 text-left lg:p-8">
            <span className="flex items-center gap-3 lg:gap-4">
              <span className="flex size-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--blue-bright),var(--blue))] text-white shadow-[0_14px_34px_rgba(0,0,0,0.4)] transition-transform duration-300 group-hover:scale-105 lg:size-[72px]">
                <svg viewBox="0 0 24 24" className="ml-0.5 size-5 lg:size-8" fill="currentColor" aria-hidden><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z" /></svg>
              </span>
              <span className="text-[12.5px] font-bold text-white lg:text-[16px]">Ver el video · 1 min · con sonido</span>
            </span>
          </button>
        )}
        {state === "ended" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[rgba(13,11,13,0.82)] px-5 lg:gap-4">
            <button type="button" onClick={onStart} className="press rounded-full bg-[linear-gradient(90deg,var(--blue-bright),var(--blue))] px-7 py-3 text-[15px] font-bold text-white lg:px-9 lg:py-4 lg:text-[17px]">Hacer mi análisis</button>
            <button type="button" onClick={play} className="px-4 py-2 text-[13.5px] font-semibold text-white lg:text-[15px]">Ver de nuevo</button>
          </div>
        )}
      </div>
    </section>
  );
}
