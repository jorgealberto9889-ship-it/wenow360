import Link from "next/link";
import { shortDate } from "@/lib/admin/format";
import { activeIncidents } from "@/lib/service-health";
import { diagnosis, SERVICE_COPY } from "@/lib/service-health-core";

// Aviso en todas las pantallas del panel mientras un servicio esté caído. El equipo del cliente ve qué deja de funcionar;
// solo el dueño ve el proveedor y qué revisar.
export async function HealthBanner({ owner }: { owner: boolean }) {
  const incidents = await activeIncidents();
  if (incidents.length === 0) return null;
  return (
    <div role="status" className="mb-5 rounded-2xl border border-[#f0b8b2] bg-[#fdeceb] px-4 py-3.5 text-[13px] leading-snug text-[#7a1d17]">
      <ul className="flex flex-col gap-2">
        {incidents.map((i) => (
          <li key={i.service}>
            <strong>{SERVICE_COPY[i.service].name} con fallas</strong> · desde: {shortDate(i.since)}. {SERVICE_COPY[i.service].impact}
            {owner && <span className="mt-0.5 block">{diagnosis(i.service, i.lastError)} <span className="opacity-75">({i.lastError})</span></span>}
          </li>
        ))}
      </ul>
      <Link href="/admin/operacion" className="mt-2 inline-block font-bold underline">Ver en Operación</Link>
    </div>
  );
}
