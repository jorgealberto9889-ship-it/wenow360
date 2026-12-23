import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { WENOW_PRODUCTS as catalog } from "../scripts/data/wenow-catalog";
import { answerBlocks, productsInAnswer, tidy } from "./chat-products";
import { composedAnswer, conditionGuide } from "./condition-guide";

const ids = (answer: string, asked = "", guide = conditionGuide(asked, "", catalog)) => productsInAnswer(answer, asked, guide, catalog).map((p) => p.id);

test("todos los productos tienen imagen", () => {
  for (const p of catalog) assert.ok(existsSync(`public${p.imageUrl}`), p.id);
});

test("la respuesta por padecimiento se muestra con una tarjeta por producto", () => {
  const g = conditionGuide("tengo diabetes", "", catalog)!;
  const answer = composedAnswer(g);
  const products = productsInAnswer(answer, "tengo diabetes", g, catalog);
  assert.deepEqual(products.map((p) => p.id), ["green-plus", "nk-plus", "resnad", "neuro-chai"]);
  const { blocks, rest } = answerBlocks(answer, products);
  assert.equal(rest.length, 0);
  assert.deepEqual(blocks.map((b) => b.product?.id ?? "texto"), ["texto", "green-plus", "nk-plus", "resnad", "neuro-chai", "texto"]);
  assert.match(blocks[1].text, /^Nopal, chía y linaza\./);
});

test("reconoce nombres cortos y no confunde palabras", () => {
  assert.deepEqual(ids("Prueba Active Burn o ENDO por la noche."), ["active-burn", "endo"]);
  assert.deepEqual(ids("Siento que vas creciendo."), []);
});

test("no muestra lo que se descarta ni productos en casos delicados", () => {
  assert.deepEqual(ids("Green Plus te queda bien. No te sugiero Synergy."), ["green-plus"]);
  assert.deepEqual(ids("Synergy y AntiOX apoyan.", "tengo hipertensión"), ["antiox"]);
  assert.deepEqual(ids("Green Plus lleva nopal.", "tengo cáncer"), []);
});

test("si el producto va dentro de una frase, el texto queda igual y la tarjeta aparte", () => {
  const products = productsInAnswer("Para tu energía te va bien Synergy.", "", null, catalog);
  const { blocks, rest } = answerBlocks("Para tu energía te va bien Synergy.", products);
  assert.equal(blocks.length, 1);
  assert.deepEqual(rest.map((p) => p.id), ["synergy"]);
});

test("quita el saludo repetido y la etiqueta «Nombre:» para que cada producto quede en su renglón", () => {
  const t = tidy("¡Qué tal! Te sugiero estas opciones:\n\nNombre: Synergy\nAporta energía.\n\nNombre: ResNAD\nApoya tus células.\n\n¿Te late?");
  assert.equal(t, "Te sugiero estas opciones:\n\nSynergy: Aporta energía.\n\nResNAD: Apoya tus células.\n\n¿Te late?");
  const { blocks, rest } = answerBlocks(t, productsInAnswer(t, "", null, catalog));
  assert.deepEqual([blocks.map((b) => b.product?.id ?? "texto"), rest.length], [["texto", "synergy", "resnad", "texto"], 0]);
  assert.equal(tidy("Green Plus: trae nopal."), "Green Plus: trae nopal.");
});
