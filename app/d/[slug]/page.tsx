import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { getPublicDistributor } from "@/lib/distributors";
import { CORPORATE_SLUG } from "@/lib/submission";
import { assistantEnabled } from "@/lib/assistant";
import { ttsEnabled } from "@/lib/tts";
import { scanProvider } from "@/lib/scan-provider";
import { WeNowFlow } from "../../_wenow/flow";

// Lo que se ve al compartir el enlace del asesor. No se indexa: son copias de la portada.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug, displayName } = await getPublicDistributor((await params).slug);
  const title = slug === CORPORATE_SLUG ? `${BRAND.name} | ${BRAND.club}` : `Haz tu ${BRAND.name} con ${displayName}`;
  const description = "Tu evaluación de bienestar en unos 3 minutos, gratis. No diagnostica ni sustituye la valoración de un profesional de salud.";
  // Al definir openGraph aquí ya no se hereda la imagen general: hay que indicarla.
  const images = [{ url: "/opengraph-image.jpg", width: 1200, height: 630, alt: BRAND.name }];
  return {
    title, description, robots: { index: false, follow: true },
    openGraph: { type: "website", siteName: BRAND.name, locale: "es_MX", title, description, images },
  };
}

export default async function DistributorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const distributor = await getPublicDistributor(slug);
  return <WeNowFlow distributor={distributor} scanProvider={scanProvider()} ttsEnabled={ttsEnabled()} assistantEnabled={assistantEnabled()} />;
}
