# WeNow 360

Evaluación personalizada de bienestar de **Club WeNow** (productos NutriDay Plus). Next 16 · React 19 · Tailwind 4 · Turso/Drizzle.
Base: BioCheck V2 de Órbita Digital, adaptada a WeNow.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Marca, textos legales y datos pendientes | `lib/brand.ts` |
| Catálogo (15 productos, ingredientes, beneficios, precios MX) | `scripts/data/wenow-catalog.ts` |
| Motor de recomendación (pesos, exclusiones, pares incompatibles) | `lib/engine/engine.ts` + `engine.test.ts` |
| Objetivos y respuestas del cuestionario | `lib/engine/answers.ts`, `app/_wenow/questions.ts` |
| Portada, cuestionario y resultado | `app/_wenow/` |
| Anillo 360° (elemento gráfico del logotipo) | `app/_wenow/ring.tsx` |
| Colores y tipografía (Montserrat) | `app/globals.css`, `app/layout.tsx` |
| Precio público / precio miembro | `lib/labels.ts` (`distributorPrice` = precio miembro) |
| Imagen al compartir el enlace (WhatsApp) | `app/opengraph-image.jpg` |
| Prompt del asistente de IA | `lib/assistant.ts` |
| Recorte de empaques (fondo blanco → transparente) | `scripts/cutout-products.py` |

## Arrancar en local

```bash
npm install
cp .env.example .env.local     # TURSO_DATABASE_URL=file:local.db y SESSION_SECRET (openssl rand -base64 32)
npm run db:migrate && npm run db:seed
npm run dev
npm test
```

## Vigilancia de servicios

Si el escaneo, Winnie, la voz o los correos fallan, sale un aviso en todo el panel, Operación marca el servicio «Con fallas» y llega un correo a las cuentas `super_admin`. Las fallas de licencia o de clave avisan a la primera; las demás, a la tercera seguida. Se repite cada 24 horas y avisa cuando el servicio vuelve. Reglas en `lib/service-health-core.ts`; conexión con la base y el correo en `lib/service-health.ts`.

La detección ocurre cuando alguien usa el servicio: sin visitas no hay aviso. Si lo que falla es el correo, el aviso solo se ve en el panel.

## Límites diarios (`lib/rate-limit.ts`)

200 escaneos y 300 evaluaciones por conexión, y 20 evaluaciones por correo. Son amplios porque en los eventos muchas personas comparten la misma red.

## Avance del cuestionario

Se guarda en la pestaña (`lib/progress.ts`) por 30 minutos y solo se retoma al recargar. Si cambian las preguntas de forma incompatible, sube la versión (`v`).

## Pendiente de WeNow (ver `lib/brand.ts`)

Razón social, WhatsApp y correo definitivos, reglas del Club, y precios de Colombia y Perú.
