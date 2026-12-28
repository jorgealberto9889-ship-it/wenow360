import { presentationProfile } from "@/lib/presentation";

// Datos públicos del distribuidor para la presentación hablada, que vive en otro dominio. Sin correo ni datos internos.
const headers = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const slug = (new URL(request.url).searchParams.get("slug") ?? "").toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(slug)) return Response.json({ error: "Enlace no válido" }, { status: 400, headers });
  const profile = await presentationProfile(slug);
  if (!profile) return Response.json({ error: "No encontrado" }, { status: 404, headers });
  return Response.json(profile, { headers });
}
