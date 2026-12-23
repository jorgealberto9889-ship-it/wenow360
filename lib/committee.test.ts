import assert from "node:assert/strict";
import { test } from "node:test";
import { WENOW_PRODUCTS as catalog } from "../scripts/data/wenow-catalog";
import { COMMITTEE, committeeText, TOPICS, topicsIn, topicsText } from "./committee";

const names = Object.fromEntries(catalog.map((p) => [p.id, p.name]));

test("todas las fichas y temas apuntan a productos del catálogo", () => {
  for (const id of Object.keys(COMMITTEE)) assert.ok(names[id], id);
  for (const t of TOPICS) for (const [id] of t.products) assert.ok(names[id], `${t.name}: ${id}`);
});

test("solo ENDO queda sin ficha del comité", () => {
  assert.deepEqual(catalog.map((p) => p.id).filter((id) => !COMMITTEE[id]), ["endo"]);
});

test("reconoce los temas como los escribe la gente", () => {
  const cases: [string, string][] = [
    ["Tengo diabetes, ¿qué me sirve?", "azúcar en sangre y diabetes"], ["se me sube el AZÚCAR", "azúcar en sangre y diabetes"],
    ["tengo la presión alta", "presión arterial"], ["no puedo dormir", "sueño y descanso"], ["me duele la rodilla", "articulaciones, artritis y dolor"],
    ["¿algo para la próstata?", "salud masculina"], ["tengo bochornos", "menopausia, periodo y ovario poliquístico"], ["sufro de migraña", "dolor de cabeza y migraña"],
  ];
  for (const [q, name] of cases) assert.ok(topicsIn(q).some((t) => t.name === name), q);
  assert.equal(topicsText("¿cuánto cuesta el kit?", names), "");
});

test("la diabetes llega con productos, ingredientes y el cuidado de la glucosa", () => {
  const text = topicsText("tengo diabetes", names);
  assert.match(text, /Green Plus \(nopal/);
  assert.match(text, /medir su glucosa/);
});

test("nada le atribuye a un producto efectos contra el cáncer ni contra urgencias", () => {
  const all = Object.keys(COMMITTEE).map(committeeText).join(" ") + JSON.stringify(TOPICS);
  assert.doesNotMatch(all, /c[aá]ncer|tumor|met[aá]stas|gangren|tromb|co[aá]gul[oa]s?\b|insuficiencia/i);
});
