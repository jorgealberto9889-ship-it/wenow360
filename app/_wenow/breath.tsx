"use client";

import { useEffect, useRef, useState } from "react";
import { breathFromTaps } from "@/lib/engine/pulse";
import { ArrowRight, PrimaryButton, Screen, TextButton, TopBar } from "./ui";

// Respiración guiada (opcional): la persona toca al iniciar cada inhalación durante 30 segundos. Aparece cuando el
// escaneo no entregó la respiración o no se pudo hacer.
const SECONDS = 30;

export function BreathStep({ onBack, onDone, onSkip }: { onBack: () => void; onDone: (bpm: number) => void; onSkip: () => void }) {
  const [state, setState] = useState<"intro" | "running" | "unclear" | "done">("intro");
  const [left, setLeft] = useState(SECONDS);
  const [count, setCount] = useState(0);
  const [bpm, setBpm] = useState<number | null>(null);
  const taps = useRef<number[]>([]);

  useEffect(() => {
    if (state !== "running") return;
    const began = performance.now();
    const id = setInterval(() => {
      const remaining = SECONDS - (performance.now() - began) / 1000;
      if (remaining > 0) return setLeft(Math.ceil(remaining));
      clearInterval(id);
      const value = breathFromTaps(taps.current);
      setBpm(value);
      setState(value === null ? "unclear" : "done");
    }, 200);
    return () => clearInterval(id);
  }, [state]);

  const start = () => {
    taps.current = [];
    setCount(0);
    setLeft(SECONDS);
    setState("running");
  };
  const tap = () => {
    taps.current.push(performance.now());
    setCount(taps.current.length);
  };

  if (state === "running") {
    return (
      <Screen top={<TopBar progress={0.95} label="Opcional" />} footer={<TextButton onClick={onSkip}>Omitir este paso</TextButton>}>
        <div className="flex flex-1 flex-col items-center justify-center pb-6 text-center">
          <h1 className="text-[21px] leading-[1.3] font-extrabold text-[var(--navy)]">Toca cada vez que empieces a inhalar</h1>
          <p className="mt-2 text-[13.5px] text-[var(--muted)]">Respira normal, sin forzarlo.</p>
          <button
            type="button" onClick={tap}
            className="mt-8 flex size-[220px] touch-manipulation flex-col items-center justify-center rounded-full bg-[#fbeef4] text-[#a51959] ring-[10px] ring-[#fbeef4]/50 select-none transition-transform duration-150 active:scale-95"
          >
            <span className="text-[25px] font-extrabold">Inhalo</span>
            <span aria-live="polite" className="mt-1 text-[13px] font-semibold">{count} {count === 1 ? "respiración" : "respiraciones"}</span>
          </button>
          <p className="mt-8 text-[15px] font-bold text-[var(--navy)] tabular-nums">{left} s</p>
        </div>
      </Screen>
    );
  }

  if (state === "done" && bpm !== null) {
    return (
      <Screen
        top={<TopBar progress={0.95} label="Opcional" />}
        footer={<><PrimaryButton onClick={() => onDone(bpm)}>Continuar <ArrowRight /></PrimaryButton><TextButton onClick={start}>Repetir</TextButton></>}
      >
        <div className="flex flex-1 flex-col items-center justify-center pb-10 text-center">
          <p className="text-[56px] leading-none font-extrabold text-[var(--navy)] tabular-nums">{bpm}</p>
          <h1 className="mt-3 text-[20px] font-extrabold text-[var(--navy)]">respiraciones por minuto</h1>
          <p className="mt-2.5 max-w-[300px] text-[14px] leading-[1.55] text-[#4a4547]">Es un aproximado a partir de tus toques. Lo verás en tu panel de bienestar.</p>
        </div>
      </Screen>
    );
  }

  return (
    <Screen
      top={<TopBar onBack={onBack} progress={0.95} label="Opcional" />}
      footer={<><PrimaryButton onClick={start}>{state === "unclear" ? "Intentar de nuevo" : `Empezar (${SECONDS} segundos)`}</PrimaryButton><TextButton onClick={onSkip}>Omitir este paso</TextButton></>}
    >
      <div className="pt-2">
        <h1 className="mt-3.5 text-[23px] leading-[1.28] font-extrabold tracking-[-0.015em] text-[var(--navy)]">Ahora, tu respiración</h1>
        <p className="mt-2.5 text-[14px] leading-[1.6] text-[#4a4547]">Siéntate con calma y respira como siempre. Durante {SECONDS} segundos, toca el botón cada vez que empieces a inhalar. No usa la cámara.</p>
        {state === "unclear" && (
          <p role="alert" className="mt-4 rounded-xl bg-[#fff8ec] px-3.5 py-3 text-[12.5px] leading-normal text-[#5a4a2e]">No pudimos calcular tu respiración con esos toques. Toca una sola vez al inicio de cada inhalación.</p>
        )}
        <p className="mt-4 text-[12px] leading-normal text-[#8a8587]">Es orientativo: no es un estudio clínico ni un diagnóstico. Al empezar, aceptas que guardemos el resultado junto con tu evaluación.</p>
      </div>
    </Screen>
  );
}
