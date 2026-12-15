// Estado del cobro mensual del cliente. Función pura para poder probarla.
export type PaymentLite = { periodKey: string; status: "pendiente" | "pagado" | "vencido" };

export type ChargeState = "sin_cobro" | "al_corriente" | "pendiente" | "vencido";

export type UnpaidPeriod = {
  periodKey: string;
  dueDate: Date;
  daysToDue: number; // negativo si ya pasó
  overdue: boolean;
};

export type NextCharge = {
  state: ChargeState;
  periodKey: string; // mes que se cobra (el más antiguo sin pagar, si hay adeudo)
  dueDate: Date; // fecha límite de pago de ese mes
  daysToDue: number; // negativo si ya pasó
  unpaid: UnpaidPeriod[]; // todos los meses sin pagar, del más antiguo al más reciente
};

const key = (y: number, m0: number) => `${new Date(Date.UTC(y, m0, 1)).getUTCFullYear()}-${String(new Date(Date.UTC(y, m0, 1)).getUTCMonth() + 1).padStart(2, "0")}`;
const dayOf = (periodKey: string, dueDay: number) => {
  const [y, m] = periodKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, Math.min(28, Math.max(1, dueDay))));
};
const following = (periodKey: string) => {
  const [y, m] = periodKey.split("-").map(Number);
  return key(y, m);
};

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const monthName = (periodKey: string) => MONTHS[Number(periodKey.slice(5)) - 1] ?? periodKey;

// «noviembre», «noviembre y diciembre», «octubre, noviembre y diciembre».
export const joinEs = (items: string[]) => (items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`);

// Todos los meses desde el primero con cobro hasta el mes en curso que no tienen un pago «pagado».
export function unpaidPeriods(now: Date, billing: { startMonth: string; dueDay: number }, payments: PaymentLite[]): UnpaidPeriod[] {
  const nowKey = key(now.getUTCFullYear(), now.getUTCMonth());
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const paid = new Set(payments.filter((p) => p.status === "pagado").map((p) => p.periodKey));
  const out: UnpaidPeriod[] = [];
  if (!/^\d{4}-\d{2}$/.test(billing.startMonth)) return out;
  // Tope de 120 meses por si la fecha de inicio está mal capturada.
  for (let k = billing.startMonth, i = 0; k <= nowKey && i < 120; k = following(k), i++) {
    if (paid.has(k)) continue;
    const dueDate = dayOf(k, billing.dueDay);
    const daysToDue = Math.ceil((dueDate.getTime() - today) / 86_400_000);
    out.push({ periodKey: k, dueDate, daysToDue, overdue: daysToDue < 0 });
  }
  return out;
}

export function nextCharge(now: Date, billing: { startMonth: string; dueDay: number }, payments: PaymentLite[]): NextCharge {
  const nowKey = key(now.getUTCFullYear(), now.getUTCMonth());
  const days = (d: Date) => Math.ceil((d.getTime() - Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())) / 86_400_000);

  // Antes del primer mes con cobro, el siguiente pago es ese mes.
  if (nowKey < billing.startMonth) {
    const due = dayOf(billing.startMonth, billing.dueDay);
    return { state: "sin_cobro", periodKey: billing.startMonth, dueDate: due, daysToDue: days(due), unpaid: [] };
  }
  const unpaid = unpaidPeriods(now, billing, payments);
  // Hay meses sin pagar: se cobra a partir del más antiguo; basta uno vencido para que el estado sea «vencido».
  if (unpaid.length) {
    const oldest = unpaid[0];
    return { state: unpaid.some((u) => u.overdue) ? "vencido" : "pendiente", periodKey: oldest.periodKey, dueDate: oldest.dueDate, daysToDue: oldest.daysToDue, unpaid };
  }
  // Todo pagado hasta el mes en curso: el siguiente cobro es el mes que viene.
  const nextKey = following(nowKey);
  const due = dayOf(nextKey, billing.dueDay);
  return { state: "al_corriente", periodKey: nextKey, dueDate: due, daysToDue: days(due), unpaid: [] };
}

// Meses que cobra el botón «Pagar ahora»: todos los adeudos; si no hay, el siguiente mes (pago por adelantado).
export const periodsToCharge = (c: NextCharge) => (c.unpaid.length ? c.unpaid.map((u) => u.periodKey) : [c.periodKey]);
