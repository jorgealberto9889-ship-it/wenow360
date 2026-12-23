import type { Ficha, ProductHighlights } from "@/db/schema";

// Modo de uso según las fichas del comité médico (2026-12-23). Manda sobre el catálogo impreso y sobre la base de datos en
// el resultado, la voz y Winnie. ENDO no viene en ese documento y conserva lo del catálogo.
type Usage = { usage: string; ritual: Ficha["ritual"]; note?: string; quick: Ficha["quick"]; flavor?: string };

const scoop = (grams: number | null, water: string, when = "Una vez al día.", extra = ""): Usage => ({
  usage: `Agrega un scoop${grams ? ` (${grams} g)` : ""} en 250 ml de ${water}. ${when === "Una vez al día." ? "Tomar una vez al día" : when.replace(/\.$/, "")}.${extra}`,
  ritual: [["Mide", `1 scoop${grams ? ` (${grams} g)` : ""}.`], ["Mezcla", `En 250 ml de ${water}.`], ["Disfruta", when]],
  quick: [...(grams ? ([["Porción", `${grams} g`]] as Ficha["quick"]) : []), ["Preparación", `250 ml de ${water}`], ["Toma", when.replace(/\.$/, "")]],
});
const twoCapsules: Usage = {
  usage: "Toma una cápsula (500 mg) por la mañana y una por la noche.",
  ritual: [["Por la mañana", "1 cápsula (500 mg)."], ["Por la noche", "1 cápsula (500 mg)."]],
  note: "El frasco de 60 cápsulas cubre 30 días.",
  quick: [["Dosis diaria", "2 cápsulas (mañana y noche)"]],
};
const protein = scoop(20, "agua o leche");

export const COMMITTEE_USAGE: Record<string, Usage> = {
  transfactor: twoCapsules,
  resnad: twoCapsules,
  "nk-plus": twoCapsules,
  purebody: {
    usage: "Toma 1 cápsula por la mañana.", ritual: [["Toma", "1 cápsula."], ["Cuándo", "Por la mañana."]],
    note: "El frasco de 30 cápsulas cubre 30 días.", quick: [["Dosis diaria", "1 cápsula por la mañana"]],
  },
  "active-burn": scoop(5, "agua"),
  "green-plus": scoop(10, "agua"),
  antiox: scoop(10, "agua"),
  "nutriday-red": protein,
  "nutriday-brown": protein,
  regenerex: scoop(10, "agua caliente", "Una vez al día, de preferencia entre la mañana y el mediodía."),
  "neuro-chai": scoop(null, "agua caliente"),
  synergy: scoop(null, "agua caliente"),
  "collagen-woman": { ...scoop(10, "agua"), flavor: "Mandarina" },
  "collagen-man": scoop(null, "agua caliente", "Una o dos veces al día."),
};

// Datos rápidos de la ficha anterior que hablan de la toma: se cambian por los del comité.
const DOSE_KEYS = new Set(["Porción", "Porciones", "Preparación", "Toma", "Tomas al día", "Momento", "Dosis diaria", "Ciclo mínimo", "Ciclo de uso", "Duración"]);

export function withCommitteeUsage<P extends { id: string; usage: string; eyebrow: string; highlights: ProductHighlights | null }>(p: P): P {
  const u = COMMITTEE_USAGE[p.id];
  if (!u) return p;
  // El sabor también aparece en el encabezado y en la frase de la ficha.
  const flavored = (t: string) => (u.flavor ? t.replace(/mora azul/g, u.flavor.toLowerCase()).replace(/MORA AZUL/g, u.flavor.toUpperCase()) : t);
  const base = { ...p, usage: u.usage, eyebrow: flavored(p.eyebrow) };
  const f = p.highlights?.ficha;
  if (!f) return base;
  const kept = f.quick.filter(([k]) => !DOSE_KEYS.has(k)).map(([k, v]): [string, string] => [k, k === "Sabor" && u.flavor ? u.flavor : v]);
  const at = kept.findIndex(([k]) => k === "Ingredientes activos");
  const quick = at < 0 ? [...kept, ...u.quick] : [...kept.slice(0, at), ...u.quick, ...kept.slice(at)];
  return { ...base, highlights: { ...p.highlights!, ficha: { ...f, tagline: flavored(f.tagline), strip: flavored(f.strip), quick, ritual: u.ritual, ritual_note: u.note ?? "" } } };
}
