import assert from "node:assert/strict";
import { test } from "node:test";
import { readProgress, type Progress } from "./progress";

const empty = { name: "", age: "" };
const ctx = { slug: "wenow", now: 10_000_000, steps: 12, empty, scanEnabled: true };
const saved: Progress<typeof empty> = { v: 1, at: ctx.now - 60_000, slug: "wenow", phase: "quiz", step: 4, draft: { name: "Ana", age: "40" }, scanToken: null, visit: "abc" };
const read = (over: object = {}, c: object = {}) => readProgress(JSON.stringify({ ...saved, ...over }), { ...ctx, ...c });

test("recupera el avance reciente de la misma pestaña", () => {
  assert.deepEqual(read(), saved);
});

test("descarta avances vencidos, de otro asesor o con otra forma", () => {
  assert.equal(read({ at: ctx.now - 31 * 60_000 }), null);
  assert.equal(read({ slug: "otro" }), null);
  assert.equal(read({ step: 12 }), null);
  assert.equal(read({ step: -1 }), null);
  assert.equal(read({ phase: "result" }), null);
  assert.equal(read({ visit: "" }), null);
  assert.equal(read({ draft: { name: "Ana" } }), null);
  for (const raw of [null, "", "{", "null", "[]"]) assert.equal(readProgress(raw, ctx), null);
});

test("si el escaneo ya no está disponible, sigue en los datos de contacto", () => {
  assert.equal(read({ phase: "scan" }, { scanEnabled: false })?.phase, "contact");
});
