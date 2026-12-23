import assert from "node:assert/strict";
import { test } from "node:test";
import { WENOW_PRODUCTS as catalog } from "../scripts/data/wenow-catalog";
import { COMMITTEE } from "./committee";
import { checkedAnswer, composedAnswer, conditionGuide, CONDITIONS, directAnswer, ENDO_INGREDIENTS, excludedText, guideText, sheetOf, type Guide } from "./condition-guide";
import { DETAILS, detailOf } from "./ingredient-details";

const ask = (latest: string, before = "") => conditionGuide(latest, before, catalog);
const plan = (latest: string, before = "") => {
  const g = ask(latest, before);
  assert.ok(g?.kind === "plan", `sin lista: ${latest}`);
  return g as Extract<Guide, { kind: "plan" }>;
};
const ids = (latest: string, before = "") => plan(latest, before).items.map((i) => i.id);

test("los ingredientes de cada padecimiento están en la ficha del producto", () => {
  for (const c of CONDITIONS) for (const x of c.pool) {
    assert.ok(catalog.some((p) => p.id === x.id), x.id);
    const real = x.id === "endo" ? ENDO_INGREDIENTS : COMMITTEE[x.id].ingredients;
    const has = (ing: string) => real.some((r) => r === ing || r.split(/[ ()]+/).includes(ing) || r.startsWith(ing));
    for (const ing of x.ingredients) assert.ok(has(ing), `${c.name} · ${x.id}: ${ing}`);
    assert.equal(new Set(x.ingredients).size, 3);
  }
});

test("un padecimiento concreto recibe 4 productos distintos con 3 ingredientes", () => {
  for (const q of ["¿Qué me recomiendas para la diabetes?", "Tengo hipertensión", "tengo GASTRITIS", "sufro de insomnio", "tengo colitis", "me diagnosticaron obesidad", "tengo artritis", "tengo el colesterol alto", "sufro de migraña", "tengo anemia", "tengo ansiedad", "mi papá tiene Alzheimer", "estoy en la menopausia", "tengo SOP", "problemas de próstata", "tengo las defensas bajas", "sufro estreñimiento", "disfunción eréctil"]) {
    const g = plan(q);
    assert.equal(new Set(g.items.map((i) => i.id)).size, 4, q);
    assert.ok(g.enforce, q);
    for (const i of g.items) assert.ok(composedAnswer(g).includes(`${i.name}: ${i.ingredients.slice(0, 2).join(", ")} y ${i.ingredients[2]}`), q);
  }
});

test("las preguntas generales siguen como antes", () => {
  for (const q of ["¿Cuánto cuesta el kit?", "¿Qué es WeNow 360?", "Quiero más energía", "¿Qué trae Green Plus?", "¿NutriDay tiene azúcar?", "algo para la piel", "no tengo diabetes, solo quiero energía", "Duermo mal y siento mucho estrés, ¿qué hábitos me ayudan?"]) {
    const g = ask(q);
    assert.ok(!g?.enforce, q);
    assert.equal(checkedAnswer("respuesta libre", g), "respuesta libre");
  }
});

test("respeta las exclusiones de la evaluación", () => {
  assert.ok(!ids("tengo hipertensión").some((x) => ["active-burn", "synergy", "regenerex"].includes(x)));
  assert.ok(!ids("tengo gastritis").includes("purebody"));
  const anti = ids("tengo diabetes y tomo warfarina");
  assert.ok(!anti.some((x) => ["green-plus", "resnad", "antiox", "endo"].includes(x)));
  assert.ok(!ids("¿y para la diabetes?", "tomo anticoagulantes").includes("green-plus"));
  assert.ok(!ids("tengo ansiedad y tomo sertralina").some((x) => ["neuro-chai", "nk-plus", "endo"].includes(x)));
  assert.ok(!ids("tengo artritis, soy hombre").includes("collagen-woman"));
});

test("avisa qué no sugerir aunque el padecimiento no esté en la lista", () => {
  assert.equal(conditionGuide("tengo asma y alergia a la leche", "", catalog), null);
  assert.match(excludedText("tengo asma y alergia a la leche", catalog), /TransFactor/);
  assert.equal(excludedText("quiero energía", catalog), "");
});

test("si no hay 4 adecuados lo dice en vez de rellenar", () => {
  assert.deepEqual(ids("tengo hígado graso"), ["purebody", "transfactor"]);
  assert.match(composedAnswer(plan("tengo hígado graso")), /te recomiendo solo PureBody y TransFactor/);
  assert.deepEqual(ids("tengo hipotiroidismo"), ["resnad"]);
});

test("urgencias y casos delicados no reciben productos", () => {
  for (const q of ["me duele mucho el pecho", "tengo diabetes y no puedo respirar", "ya no quiero vivir, quiero morir", "tengo la presión en 190/120", "vomité sangre", "mi azúcar está en 450", "se me puso el pie negro y tengo diabetes"]) assert.equal(ask(q)?.kind, "urgent", q);
  for (const q of ["tengo cáncer de colon", "estoy embarazada y tengo gastritis", "mi hija de 8 años tiene anemia", "tengo epilepsia", "tengo lupus", "tengo psoriasis", "insuficiencia renal", "tuve un infarto"]) assert.equal(ask(q)?.kind, "review", q);
  const g = ask("tengo cáncer");
  assert.doesNotMatch(checkedAnswer("Te sugiero TransFactor y NK+.", g), /TransFactor/);
  assert.equal(checkedAnswer("Te acompaño; revísalo con oncología.", g), "Te acompaño; revísalo con oncología.");
  assert.equal(ask("no estoy embarazada, tengo gastritis")?.kind, "plan");
});

test("una respuesta del modelo solo pasa si cumple el formato y no promete curar", () => {
  const g = plan("tengo diabetes");
  const good = g.items.map((i) => `${i.name}: ${i.ingredients.join(", ")}. Puede ayudar.`).join("\n") + "\nNo reemplazan tu tratamiento: coméntalo con tu médico.";
  assert.equal(checkedAnswer(good, g), good);
  assert.equal(checkedAnswer(good.replace("Puede ayudar", "Cura la diabetes"), g), composedAnswer(g));
  assert.equal(checkedAnswer(good.replace(g.items[3].name, "Bloom"), g), composedAnswer(g));
  assert.equal(checkedAnswer(good.replace(g.items[0].ingredients[0], "berberina"), g), composedAnswer(g));
});

test("los textos no prometen curar ni usan arrobas", () => {
  const all = CONDITIONS.map((c) => JSON.stringify(c.pool) + (c.care ?? "")).join(" ");
  assert.doesNotMatch(all, /\bcuran?\b|previenen?\b|\btratan?\b|@|nos dijiste|bloom/i);
  assert.match(guideText(plan("tengo diabetes")), /exactamente estos 4 productos/);
});

test("la lista por padecimiento sale ordenada, con el precio una sola vez", () => {
  const s = sheetOf(plan("sufro de insomnio"))!;
  assert.equal(s.items.length, 4);
  assert.deepEqual(s.items.filter((i) => i.price).map((i) => i.id), ["endo"]);
  assert.match(s.price!, /\$990/);
  assert.ok(s.items.every((i) => i.ingredients.length === 3 && i.how.length < 130));
});

test("las respuestas fijas no pasan por el modelo y las demás sí", () => {
  assert.ok(directAnswer(ask("tengo diabetes")));
  assert.ok(directAnswer(ask("Tomo warfarina", "tengo diabetes")));
  assert.match(directAnswer(ask("tengo cáncer"))!, /oncología/);
  assert.equal(directAnswer(ask("¿cuánto cuesta el kit?", "tengo cáncer")), null);
  assert.equal(directAnswer(ask("¿Con cuál me conviene empezar?", "tengo diabetes")), null);
  assert.equal(directAnswer(ask("quiero más energía")), null);
});

test("cada padecimiento explica el porqué, da ciencia de sus ingredientes y pregunta, y contestarla no repite la lista", () => {
  const names = new RegExp(catalog.map((p) => p.name.replace("+", "\\+")).join("|"));
  for (const c of CONDITIONS) {
    const text = [c.why, ...c.more, ...c.benefits, ...c.tips, ...c.science.map(([, f]) => f)].join(" ");
    assert.ok(c.why.length < 280 && !names.test(text), c.name);
    assert.doesNotMatch(text, /\bcuran?\b|previen|\btratar?\b|garantiz|@/i);
    // Cada dato habla de un ingrediente que está en la lista de ese padecimiento.
    for (const [ing] of c.science) assert.ok(c.pool.some((x) => x.ingredients.includes(ing)), `${c.name}: ${ing}`);
    for (const o of c.follow.options) {
      assert.ok(o.length <= 24, o);
      const before = c.name === "tu tiroides" ? "tengo hipotiroidismo" : "tengo diabetes";
      assert.equal(directAnswer(ask(o, before)), null, `${c.name}: ${o}`);
    }
  }
  assert.match(guideText(ask("Después de comer", "tengo diabetes")!), /con cuál de estos empezaría/);
});

test("el resumen va antes de la lista y solo cita ingredientes que se muestran", () => {
  for (const [q, before] of [["tengo diabetes", ""], ["tengo hipertensión", ""], ["tengo gastritis", ""], ["sufro de insomnio", ""], ["Tomo warfarina", "tengo diabetes"], ["tengo hígado graso", ""]]) {
    const g = plan(q, before);
    const s = sheetOf(g)!;
    const shown = g.items.flatMap((i) => i.ingredients.map((x) => x.toLowerCase()));
    assert.ok(s.science.length >= 2 && s.science.length <= 3, q);
    for (const f of s.science) assert.ok(shown.includes(f.name.toLowerCase()), `${q}: ${f.name}`);
    const text = composedAnswer(g);
    assert.ok(text.indexOf("Lo que dice la ciencia") < text.indexOf(`${g.items[0].name}: `), q);
    assert.ok(text.length < 4000);
  }
});

test("cada ingrediente de cada producto explica cómo ayuda y por qué", () => {
  const topics = new Set(CONDITIONS.map((c) => c.name));
  const used = new Set(CONDITIONS.flatMap((c) => c.pool.flatMap((x) => x.ingredients)));
  for (const c of CONDITIONS) for (const x of c.pool) for (const ing of x.ingredients) assert.ok(detailOf(ing, c.name), `${c.name}: ${ing}`);
  for (const [key, text] of Object.entries(DETAILS)) {
    const [ing, topic] = key.split("|");
    assert.ok(used.has(ing) && (!topic || topics.has(topic)), key);
    assert.ok(text.length >= 60 && text.length <= 180 && text.endsWith("."), `${key}: ${text.length}`);
    assert.doesNotMatch(text, /\bcuran?\b|previen|\btratar?\b|garantiz|@|satisfech[oa]\b/i, key);
  }
});

test("el texto guardado de cualquier padecimiento, solo o en pareja, cabe en el límite del chat", () => {
  const say = ["diabetes", "hipertensión", "colesterol", "obesidad", "gastritis", "colitis", "estreñimiento", "insomnio", "ansiedad", "artritis", "hígado graso", "infecciones frecuentes", "pérdida de memoria", "menopausia", "ovario poliquístico", "próstata", "disfunción eréctil", "migraña", "anemia", "hipotiroidismo"];
  assert.equal(say.length, CONDITIONS.length);
  for (const a of say) for (const b of say) {
    const g = conditionGuide(`tengo ${a} y ${b}`, "", catalog);
    if (g?.kind === "plan" && g.items.length) assert.ok(composedAnswer(g).length < 4000, `${a} y ${b}: ${composedAnswer(g).length}`);
  }
});

test("cierra con beneficios posibles, después de los productos y antes de la pregunta", () => {
  for (const c of CONDITIONS) {
    assert.ok(c.benefits.length >= 3 && c.benefits.length <= 4, c.name);
    for (const b of c.benefits) assert.ok(b.length <= 60 && !b.endsWith("."), b);
  }
  const g = plan("tengo diabetes e insomnio");
  assert.equal(sheetOf(g)!.benefits.length, 5);
  const text = composedAnswer(plan("tengo diabetes"));
  const at = text.indexOf("Beneficios que podrías notar");
  assert.ok(at > text.indexOf("Neuro CHAI: ") && at < text.indexOf("¿En qué momento"));
});

test("da consejos concretos de hábitos después de los beneficios", () => {
  for (const c of CONDITIONS) {
    assert.equal(c.tips.length, 3, c.name);
    for (const t of c.tips) assert.ok(t.length <= 110 && t.endsWith("."), t);
  }
  assert.equal(sheetOf(plan("tengo diabetes e insomnio"))!.tips.length, 4);
  const text = composedAnswer(plan("tengo diabetes"));
  const at = text.indexOf("Consejos para tu día a día");
  assert.ok(at > text.indexOf("Beneficios que podrías notar") && at < text.indexOf("¿En qué momento"));
});
