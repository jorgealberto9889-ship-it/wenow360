import assert from "node:assert/strict";
import { test } from "node:test";
import { WENOW_PRODUCTS } from "../../scripts/data/wenow-catalog";
import { answersSchema, type AnswersInput } from "./answers";
import { calculateResult } from "./engine";

const catalog = WENOW_PRODUCTS.map((p) => ({ id: p.id, type: p.type, active: true, goals: p.goals }));
const base: AnswersInput = {
  age: 35, biologicalSex: "female", pregnancy: "no", heightCm: null, heightCertainty: null, weightKg: null, weightCertainty: null,
  primaryGoal: "energy", secondaryGoals: [],
  metrics: { energy: 0, stress: 0, sleep: 0, weight: 0, digestion: 0, focus: -1, muscle: -1, mobility: -1 },
  commitment: "ready", sleepHours: "7-8", waterGlasses: "1.5-2l", produceServings: "daily", activityLevel: "moderate",
  tobacco: "never", alcohol: "none", caffeineSensitive: "no", swallowing: "no",
  dietary: ["none"], medications: ["none"], conditions: ["none"], conditionDetails: "", medicationDetails: "",
};
const run = (patch: Partial<AnswersInput> = {}, bio: Parameters<typeof calculateResult>[2] = null, estimate = true) => calculateResult(answersSchema.parse({ ...base, ...patch }), catalog, bio, estimate);
const worst: Partial<AnswersInput> = { metrics: { ...base.metrics, stress: 3, sleep: 3, energy: 3 }, sleepHours: "under-5", activityLevel: "sedentary", tobacco: "current", alcohol: "frequent" };

test("extremos: las escalas van de 0 a 10 y de 0 a 100", () => {
  const good = run().lifestyle!;
  assert.deepEqual([good.stress.score, good.stress.label, good.recovery.score, good.recovery.label], [0, "Bajo", 100, "Buena"]);
  const bad = run(worst).lifestyle!;
  assert.deepEqual([bad.stress.score, bad.stress.label, bad.recovery.score, bad.recovery.label], [10, "Alto", 0, "Baja"]);
});

test("más tensión reportada sube el estrés y baja la recuperación", () => {
  const levels = [0, 1, 2, 3].map((stress) => run({ metrics: { ...base.metrics, stress } }).lifestyle!);
  for (let i = 1; i < 4; i++) {
    assert.ok(levels[i].stress.score > levels[i - 1].stress.score);
    assert.ok(levels[i].recovery.score < levels[i - 1].recovery.score);
  }
  assert.deepEqual(levels.map((l) => l.stress.label), ["Bajo", "Bajo", "Moderado", "Alto"]);
});

test("con solo pulso no se inventan mediciones y sí hay índice", () => {
  const r = run(worst, { heartRateBpm: 70, respiratoryRateBpm: null });
  assert.equal(r.biometric!.stress, null);
  const v = r.biometric!.values;
  assert.deepEqual([v.stressIndex, v.hrvSdnnMs, v.parasympatheticActivity, v.respiratoryRateBpm], [null, null, null, null]);
  assert.equal(r.lifestyle!.wellness.total, 3);
  assert.equal(r.lifestyle!.wellness.score, 33);
});

test("sin escaneo hay lectura según respuestas y no cambia los productos", () => {
  const without = run(worst);
  assert.equal(without.biometric, null);
  assert.equal(without.lifestyle!.wellness.total, 2);
  assert.deepEqual(run(worst, { heartRateBpm: 70, respiratoryRateBpm: null }).recommendations, without.recommendations);
});

test("si no se genera recomendación (menor de edad) tampoco hay lectura", () => {
  assert.equal(run({ age: 15 }).lifestyle, null);
});

test("con el plan completo solo hay mediciones: nada se estima, ni con escaneo ni sin él", () => {
  const bio = { heartRateBpm: 70, respiratoryRateBpm: 15, hrvSdnnMs: 48, hrvLnrmssdMs: 3.6, stressIndex: 3.1, parasympatheticActivity: 55 };
  for (const b of [bio, null]) {
    const r = run(worst, b, false);
    assert.deepEqual([r.lifestyle, r.estimates], [null, null]);
  }
  const v = run(worst, bio, false).biometric!.values;
  assert.deepEqual([v.respiratoryRateBpm, v.hrvSdnnMs, v.stressIndex, v.parasympatheticActivity], [15, 48, 3.1, 55]);
});
