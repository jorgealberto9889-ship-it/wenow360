import type { NextConfig } from "next";

// Shen.AI (escaneo facial) usa SharedArrayBuffer, que el navegador solo permite con aislamiento entre
// orígenes. Se activa únicamente con ese proveedor y en las páginas donde corre el WeNow 360.
const crossOriginIsolation = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
];

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // La cámara (escaneo) y el micrófono (dictado a Winnie) solo los puede pedir este sitio.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(), payment=()" },
];
// Paneles y resultados personales: nadie los puede incrustar en otra página.
const noFraming = [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }, { key: "X-Frame-Options", value: "SAMEORIGIN" }];

// La presentación hablada es un sitio estático en su propio proyecto de Vercel; aquí se muestra bajo /presentacion.
const presentation = (process.env.PRESENTATION_ORIGIN || "https://oportunidad-wenow.vercel.app").replace(/\/$/, "");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/presentacion", has: [{ type: "query", key: "s", value: "(?<s>[A-Za-z0-9-]+)" }], destination: "/presentacion/:s", permanent: false },
      { source: "/presentacion", destination: "/presentacion/inicio", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/presentacion/producto", destination: `${presentation}/producto.html` },
      { source: "/presentacion/:slug([A-Za-z0-9-]+)", destination: `${presentation}/` },
      { source: "/presentacion/:path*", destination: `${presentation}/:path*` },
    ];
  },
  async headers() {
    // El service worker del portal siempre se revisa en cada visita, para que las actualizaciones lleguen.
    const serviceWorker = { source: "/portal-sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] };
    const base = [
      { source: "/:path*", headers: securityHeaders },
      ...["/admin/:path*", "/portal/:path*", "/r/:path*"].map((source) => ({ source, headers: noFraming })),
      serviceWorker,
    ];
    if (process.env.SCAN_PROVIDER !== "shenai") return base;
    return [
      ...base,
      { source: "/", headers: crossOriginIsolation },
      { source: "/d/:slug", headers: crossOriginIsolation },
      // Los workers de la librería también deben declarar el aislamiento.
      { source: "/vendor/shenai/:path*", headers: [...crossOriginIsolation, { key: "Cross-Origin-Resource-Policy", value: "same-origin" }] },
    ];
  },
};

export default nextConfig;
