import "server-only";
import {
  AREAS_INTRO, areaReason, areaStatus, areaWhy, biometricInsights, bridgeText, estimateInsights, introText, lifestyleInsights, offerSpeech, panelCta,
  PRIORITY_WORD, howToTake, kitPairs, productContent, productTip, reasonText, recap, topBenefits,
} from "@/app/_wenow/copy";
import type { Draft } from "@/app/_wenow/questions";
import type { SubmitResult } from "./assessments";

const FIXED = ["recap", "areas", "biometric", "analysis", "habits", "bridge", "intro", "offer"] as const;
const ORDINALS = ["Primero", "Segundo", "Tercero", "Cuarto", "Quinto"];

export function isNarrationSection(section: string, saved: SubmitResult) {
  if ((FIXED as readonly string[]).includes(section)) return true;
  return section.startsWith("product-") && saved.products.some((p) => `product-${p.id}` === section);
}

// Guiones por sección, construidos con los mismos textos que muestra la pantalla (app/_wenow/copy.ts).
export function narrationParagraphs(section: string, saved: SubmitResult, draft: Draft, name: string, advisor: string): string[] {
  const { result, products } = saved;
  const hasProducts = !result.stopped && products.length > 0;

  if (section.startsWith("product-")) {
    const index = products.findIndex((p) => `product-${p.id}` === section);
    const p = products[index];
    if (!p) return [];
    const rec = result.recommendations.find((r) => r.productId === p.id);
    const tip = productTip(p.id, draft);
    const c = productContent(p);
    const { top, total } = topBenefits(p);
    const pairs = kitPairs(p, products);
    // Mismo orden que la tarjeta en pantalla: por qué para ti, cómo te apoya, lo que más destaca, cómo tomarlo y con qué combina.
    return [
      `${ORDINALS[index] ?? ""}: ${p.name}, ${rec ? PRIORITY_WORD[rec.priorityLabel] : "complementaria"}.`,
      reasonText(rec),
      tip,
      `Cómo puede apoyarte: ${c.summary}`,
      top.length ? `Lo que más destaca: ${top.join(". ")}.${total > top.length ? " El resto lo ves en tu pantalla." : ""}` : "",
      `Cómo tomarlo: ${howToTake(p)}`,
      pairs.length ? `En tu kit, combina bien con ${pairs.map((x) => x.name).join(" y ")}.` : "",
    ].filter((x): x is string => Boolean(x));
  }

  switch (section) {
    case "recap": {
      const r = recap(draft, name);
      return [
        r.first ? `Hola, ${r.first}.` : "Hola.",
        `Nos dijiste que tu prioridad hoy es ${r.primary}${r.secondaryClause}. ${r.closing}`,
        `${r.notes}${r.outro}`,
        `${r.next} Toca «${panelCta(result) ?? "Ver lo que encontramos"}» para continuar.`,
      ];
    }
    case "areas":
      return [
        "Este es tu resumen de bienestar.",
        AREAS_INTRO,
        ...result.areas.map((a) => `${a.title}: ${areaStatus(a).toLowerCase()}. ${areaReason(a)} ${areaWhy(a)}`),
      ];
    case "biometric": {
      const { biometric, lifestyle, estimates } = result;
      if (!biometric && !lifestyle) return [];
      const { items, note } = biometric ? biometricInsights(biometric, draft) : { items: [], note: null };
      return [
        !lifestyle ? "Este es tu panel de mediciones, a partir de tu escaneo. Es orientativo y no reemplaza un estudio clínico."
          : biometric ? "Este es tu panel de bienestar. Reúne lo que midió la cámara y lo que nos contaste. Es orientativo y no reemplaza un estudio clínico."
          : "Este es tu panel de bienestar, a partir de lo que nos contaste. Es orientativo y no reemplaza un estudio clínico.",
        ...items.map((i) => `${i.label}: ${i.reading.toLowerCase()}. ${i.what} ${i.context}`),
        ...(note ? [note] : []),
        ...(estimates ? estimateInsights(estimates) : []),
        ...(lifestyle ? lifestyleInsights(lifestyle, biometric?.values.stressIndex != null) : []),
      ];
    }
    case "analysis":
      return ["¿Qué significa tu resultado?", ...result.analysisSummary];
    case "habits":
      return [
        "Estos son tus hábitos sugeridos: pocas acciones, concretas, que puedes empezar esta semana.",
        ...result.habits.map((h, i) => `${ORDINALS[i] ?? ""}: ${h.title}. ${h.detail} ${h.benefit}`),
      ];
    case "bridge": {
      if (!hasProducts) return [];
      const b = bridgeText(result.areas);
      return [b.title.replace("…", ","), b.body, `Toca «${b.cta}» para conocerla.`];
    }
    case "intro":
      return hasProducts ? [introText(result.areas, name)] : [result.headline, result.explanation];
    case "offer":
      return hasProducts ? offerSpeech(products, advisor) : [];
  }
  return [];
}
