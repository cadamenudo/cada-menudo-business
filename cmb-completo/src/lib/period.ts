// Date period shared by Inicio, Gastos and Mi contador. Dates are local YYYY-MM-DD strings.
export type Period =
  | { kind: "all" }
  | { kind: "month"; year: number; month: number } // month: 1-12
  | { kind: "range"; from: string; to: string };

const MONTHS = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function monthPeriodOf(date: Date): Period {
  return { kind: "month", year: date.getFullYear(), month: date.getMonth() + 1 };
}

export function rangePeriod(a: string, b: string): Period {
  return a <= b ? { kind: "range", from: a, to: b } : { kind: "range", from: b, to: a };
}

/** Both ends are inclusive. */
export function isInPeriod(isoDate: string, period: Period): boolean {
  const day = isoDate.slice(0, 10);
  if (period.kind === "all") return true;
  if (period.kind === "month") return day.slice(0, 7) === `${period.year}-${pad(period.month)}`;
  return day >= period.from && day <= period.to;
}

export function shiftMonth(period: Period, delta: number, today: Date = new Date()): Period {
  let year = today.getFullYear();
  let month = today.getMonth() + 1;
  if (period.kind === "month") {
    year = period.year;
    month = period.month;
  } else if (period.kind === "range") {
    const start = fromIsoDate(period.from);
    year = start.getFullYear();
    month = start.getMonth() + 1;
  }
  const index = year * 12 + (month - 1) + delta;
  return { kind: "month", year: Math.floor(index / 12), month: (((index % 12) + 12) % 12) + 1 };
}

function shortDay(iso: string): string {
  const d = fromIsoDate(iso);
  const name = MONTHS[d.getMonth()] ?? "";
  return `${d.getDate()} ${name.slice(0, 3).toLowerCase()} ${d.getFullYear()}`;
}

export function periodLabel(period: Period): string {
  if (period.kind === "all") return "Todas las fechas";
  if (period.kind === "month") return `${MONTHS[period.month - 1] ?? ""} ${period.year}`;
  if (period.from === period.to) return shortDay(period.from);
  return `${shortDay(period.from)} – ${shortDay(period.to)}`;
}
