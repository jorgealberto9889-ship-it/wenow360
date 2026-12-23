import type { MetadataRoute } from "next";

// /r y /d no se bloquean aquí: ya piden no ser indexadas con su propia etiqueta, y WhatsApp necesita leer /d.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/portal", "/api/", "/registro/", "/baja/", "/tienda/"] } };
}
