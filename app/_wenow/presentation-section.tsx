import Image from "next/image";
import { BRAND } from "@/lib/brand";
import { CheckIcon } from "./ui";

const CHAPTERS = [
  ["El Club", "Quiénes somos y qué nos mueve."],
  ["Los productos", "La línea NutriDay Plus, ingrediente por ingrediente."],
  [BRAND.name, "La tecnología que te acompaña."],
  ["El plan", "Cómo funciona el plan de compensación."],
];

// Presentación hablada del Club. Vive en /presentacion/<slug> (next.config.ts la toma de otro proyecto): por eso va con <a>
// y no con <Link>. El slug conserva a quien invitó, con su nombre y sus datos de contacto.
export function PresentationSection({ slug }: { slug: string }) {
  const href = `/presentacion/${encodeURIComponent(slug)}`;
  return (
    <section id="presentacion" className="mx-auto w-full max-w-[1180px] scroll-mt-20 px-5 pt-16 lg:px-8 lg:pt-24">
      <div className="grid items-center gap-7 rounded-[32px] border border-[var(--line)] bg-white p-4 shadow-[0_24px_50px_rgba(56,56,56,0.06)] lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:p-8">
        <a href={href} aria-label="Ver la presentación del Club" className="group relative block aspect-video overflow-hidden rounded-[22px] bg-[#0d0b0d] lg:rounded-[26px]">
          <Image src="/assets/presentacion-portada.webp" alt="" fill sizes="(min-width:1024px) 590px, 92vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none" />
          <span className="absolute right-3 bottom-3 flex size-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--blue-bright),var(--blue))] text-white shadow-[0_14px_34px_rgba(0,0,0,0.4)] transition-transform duration-300 group-hover:scale-105 lg:right-5 lg:bottom-5 lg:size-16">
            <svg viewBox="0 0 24 24" className="ml-0.5 size-6 lg:size-7" fill="currentColor" aria-hidden><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z" /></svg>
          </span>
        </a>
        <div className="px-2 pb-3 lg:px-0 lg:pr-4 lg:pb-0">
          <span className="text-[11.5px] font-bold tracking-[0.1em] text-[var(--blue)] uppercase">Presentación</span>
          <h2 className="mt-3 text-[32px] leading-[1.1] font-extrabold tracking-[-0.03em] text-[var(--navy)] text-balance lg:text-[40px]">Conoce el {BRAND.club} de principio a fin</h2>
          <p className="mt-3 text-[15px] leading-[1.6] text-[#4d4749]">Una presentación guiada con voz. Puedes ver la completa, de unos 25 minutos, o la versión corta, de unos 5.</p>
          <ul className="mt-5 flex flex-col gap-3">
            {CHAPTERS.map(([title, text]) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#f9e9f1] text-[var(--blue)]"><CheckIcon size={12} /></span>
                <span className="text-[14px] leading-[1.5] text-[#4d4749]"><strong className="font-bold text-[var(--navy)]">{title}.</strong> {text}</span>
              </li>
            ))}
          </ul>
          <a href={href} className="press mt-7 inline-flex items-center justify-center rounded-full bg-[var(--navy)] px-6 py-3.5 text-[15px] font-bold text-white">Ver la presentación</a>
        </div>
      </div>
    </section>
  );
}
