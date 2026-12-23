import { notFound } from "next/navigation";
import { describeBiometrics } from "@/lib/engine/biometrics";
import { describeLifestyle } from "@/lib/engine/lifestyle";
import { describeEstimates } from "@/lib/engine/pulse";
import type { Answers } from "@/lib/engine/answers";
import { ClinicalPanel } from "@/app/_wenow/clinical-panel";

// Vista de diseño del panel con valores de ejemplo. Solo existe en desarrollo.
export const dynamic = "force-dynamic";

const NONE = { hrvSdnnMs: null, hrvLnrmssdMs: null, stressIndex: null, parasympatheticActivity: null };
const HR = [71, 72, 74, 73, 71, 70, 72, 75, 74, 72, 71, 70, 69, 71, 73, 74, 72, 71, 70, 72, 73, 72, 71, 72];
const SAMPLES = {
  completo: { heartRateBpm: 72, respiratoryRateBpm: 16, hrvSdnnMs: 54, hrvLnrmssdMs: 3.9, stressIndex: 3.2, parasympatheticActivity: 58, hrSeries: HR },
  alto: { heartRateBpm: 104, respiratoryRateBpm: 22, hrvSdnnMs: 24, hrvLnrmssdMs: 2.7, stressIndex: 9.3, parasympatheticActivity: 22 },
  parcial: { heartRateBpm: 66, respiratoryRateBpm: null, hrvSdnnMs: null, hrvLnrmssdMs: null, stressIndex: 6.1, parasympatheticActivity: null },
  basico: { heartRateBpm: 72, respiratoryRateBpm: null, ...NONE, hrSeries: HR }, // plan gratuito: solo pulso
  respuestas: null, // sin escaneo
};
const ANSWERS = { metrics: { stress: 2, sleep: 2, energy: 1 }, sleepHours: "5-6", activityLevel: "light", tobacco: "never", alcohol: "occasional" } as unknown as Answers;

export default async function Page({ searchParams }: { searchParams: Promise<{ caso?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { caso } = await searchParams;
  const key = caso && caso in SAMPLES ? (caso as keyof typeof SAMPLES) : "completo";
  const bio = describeBiometrics(SAMPLES[key]);
  const withAnswers = key === "basico" || key === "respuestas";
  return <ClinicalPanel bio={bio} lifestyle={withAnswers ? describeLifestyle(ANSWERS, bio) : null} estimates={withAnswers ? describeEstimates(bio, null, 15) : null} completedAt={new Date().toISOString()} />;
}
