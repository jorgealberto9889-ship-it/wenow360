import assert from "node:assert/strict";
import { test } from "node:test";
import { diagnosis, isDown, parseHealth, registerFailure, type Health } from "./service-health-core";

const at = (h: number) => new Date(Date.UTC(2026, 11, 23, h));
const run = (errors: string[]) => {
  let health: Health | null = null;
  return errors.map((e, i) => {
    const r = registerFailure(health, e, at(i));
    health = r.health;
    return r.alert;
  });
};

test("una falla de licencia o de clave avisa a la primera", () => {
  assert.deepEqual(run(["shenai_token_409"]), [true]);
  assert.deepEqual(run(["Google TTS 403: denied"]), [true]);
  assert.deepEqual(run(["Gemini x 400: API key not valid. Please pass a valid API key."]), [true]);
});

test("una falla pasajera avisa solo a la tercera seguida, y una sola vez", () => {
  assert.deepEqual(run(["fetch failed", "Gemini x 503: ", "fetch failed", "fetch failed"]), [false, false, true, false]);
});

test("si la caída sigue, el aviso se repite a las 24 horas y conserva el inicio", () => {
  const first = registerFailure(null, "shenai_token_409", at(0)).health;
  assert.equal(registerFailure(first, "shenai_token_409", at(23)).alert, false);
  const next = registerFailure(first, "shenai_token_409", at(24));
  assert.equal(next.alert, true);
  assert.equal(next.health.since, first.since);
});

test("un número parecido dentro de otro no cuenta como error de licencia", () => {
  assert.equal(isDown(registerFailure(null, "timeout 14090 ms", at(0)).health), false);
});

test("el estado guardado se lee de vuelta y lo dañado se ignora", () => {
  const { health } = registerFailure(null, "shenai_token_409", at(0));
  assert.deepEqual(parseHealth(JSON.stringify(health)), health);
  for (const bad of [null, "", "{", "{}", "null"]) assert.equal(parseHealth(bad), null);
});

test("el 409 del escaneo explica que es la licencia", () => {
  assert.match(diagnosis("escaneo", "shenai_token_409"), /licencia/);
});
