import assert from "node:assert/strict";
import { test } from "node:test";
import { describeBiometrics } from "./biometrics";
import { analyzeBeats, breathFromTaps, describeEstimates } from "./pulse";

// Latidos simulados: pulso base con un vaivén respiratorio de amplitud conocida y ruido repetible.
function beats(bpm: number, breath: number, amp: number, noise = 5) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  const out: number[] = [];
  for (let t = 0; t < 60; ) {
    const d = 60000 / bpm + amp * Math.sin((2 * Math.PI * breath * t) / 60) + noise * rnd();
    out.push(d);
    t += d / 1000;
  }
  return out;
}
const bio = (hr: number, extra = {}) => describeBiometrics({ heartRateBpm: hr, respiratoryRateBpm: null, ...extra });

test("recupera la respiración simulada con margen de 1 rpm", () => {
  for (const [hr, br] of [[60, 12], [72, 15], [80, 18], [65, 9], [90, 22]]) {
    const got = analyzeBeats(beats(hr, br, 35)).breathBpm;
    assert.ok(got !== null && Math.abs(got - br) <= 1, `${hr}/${br}: ${got}`);
  }
});

test("sin vaivén claro o con pocos latidos no estima respiración", () => {
  assert.equal(analyzeBeats(beats(72, 15, 0, 20)).breathBpm, null);
  assert.deepEqual(analyzeBeats(beats(72, 15, 35).slice(0, 20)), { rmssdMs: null, breathBpm: null });
  assert.deepEqual(analyzeBeats(null), { rmssdMs: null, breathBpm: null });
  assert.deepEqual(analyzeBeats(beats(72, 15, 35).map((d, i) => (i % 3 ? d : d * 2))), { rmssdMs: null, breathBpm: null });
});

test("RMSSD conocido: latidos alternados de 800 y 840 ms dan 40 ms", () => {
  assert.equal(analyzeBeats(Array.from({ length: 70 }, (_, i) => (i % 2 ? 840 : 800))).rmssdMs, 40);
});

test("respiración guiada: toques cada 4 s son 15 rpm; datos absurdos no cuentan", () => {
  assert.equal(breathFromTaps([0, 4000, 8000, 12000]), 15);
  assert.equal(breathFromTaps([0, 4000]), null);
  assert.equal(breathFromTaps([0, 200, 400, 600]), null);
});

test("solo pulso da un nivel de calma; nunca una respiración", () => {
  const e = describeEstimates(bio(72), null, null)!;
  assert.deepEqual([e.calm!.label, e.calm!.source, e.breath], ["Media", "pulse", null]);
  assert.equal(describeEstimates(bio(60), null, null)!.calm!.label, "Alta");
  assert.equal(describeEstimates(bio(95), null, null)!.calm!.label, "Baja");
});

test("lo medido por Shen.AI siempre tiene prioridad sobre lo estimado", () => {
  assert.equal(describeEstimates(bio(72, { respiratoryRateBpm: 16, parasympatheticActivity: 55 }), { rmssdMs: 40, breathBpm: 12 }, 14), null);
});

test("sin escaneo se conserva la respiración guiada", () => {
  const e = describeEstimates(null, null, 16)!;
  assert.deepEqual([e.calm, e.breath!.bpm, e.breath!.source], [null, 16, "guided"]);
});
