import dayjs from "dayjs";
import "dayjs/locale/es";
import type {
  OccupancyUnit,
  PeakHourDto,
  TargetOccupancyDto,
  TrendGranularity,
} from "../services/reportEndpoints";

export const LOW_OCCUPANCY = 0.2;
export const HIGH_OCCUPANCY = 0.85;

export const DEFAULT_FIRST_HOUR = 8;
export const DEFAULT_LAST_HOUR = 18;

export const WEEK_DAYS: { dayOfWeek: number; label: string; name: string }[] = [
  { dayOfWeek: 1, label: "Lun", name: "Lunes" },
  { dayOfWeek: 2, label: "Mar", name: "Martes" },
  { dayOfWeek: 3, label: "Mié", name: "Miércoles" },
  { dayOfWeek: 4, label: "Jue", name: "Jueves" },
  { dayOfWeek: 5, label: "Vie", name: "Viernes" },
  { dayOfWeek: 6, label: "Sáb", name: "Sábado" },
  { dayOfWeek: 0, label: "Dom", name: "Domingo" },
];

const number = (value: number) => value.toLocaleString("es-AR", { maximumFractionDigits: 1 });

export function formatRate(rate: number) {
  const percent = rate * 100;
  return `${percent > 0 && percent < 10 ? number(percent) : Math.round(percent)} %`;
}

export const formatHours = (hours: number) => `${number(hours)} h`;

export const formatAmount = (value: number, unit: OccupancyUnit) =>
  unit === "days" ? `${number(value)} ${value === 1 ? "día" : "días"}` : formatHours(value);

export const occupancyDetail = (t: TargetOccupancyDto) =>
  `${formatAmount(t.reserved, t.unit)} de ${formatAmount(t.available, t.unit)}`;

export function formatResponseTime(minutes: number) {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = minutes / 60;
  return hours < 48 ? `${number(Math.round(hours * 10) / 10)} h` : `${Math.round(hours / 24)} días`;
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function occupancyReading(targets: TargetOccupancyDto[], one: string, many: string): string | null {
  const measured = targets.filter((t) => t.occupancy !== null);
  const low = measured.filter((t) => (t.occupancy ?? 0) < LOW_OCCUPANCY).length;
  const high = measured.filter((t) => (t.occupancy ?? 0) > HIGH_OCCUPANCY).length;

  const parts = [
    low > 0 ? `${count(low, one, many)} por debajo del ${formatRate(LOW_OCCUPANCY)}` : null,
    high > 0 ? `${count(high, one, many)} por encima del ${formatRate(HIGH_OCCUPANCY)}` : null,
  ].filter(Boolean);

  return parts.length > 0 ? `${parts.join(" y ")}.` : null;
}

export function hourRange(cells: PeakHourDto[]): number[] {
  const first = Math.min(DEFAULT_FIRST_HOUR, ...cells.map((c) => c.hour));
  const last = Math.max(DEFAULT_LAST_HOUR, ...cells.map((c) => c.hour));
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

export const hourSlot = (hour: number) => `${hour} a ${hour + 1} h`;

export function trendLabel(start: string, granularity: TrendGranularity) {
  const day = dayjs(start).locale("es");
  if (granularity === "month") return day.format("MMM YY");
  return day.format("D/M");
}

export const TREND_TITLE: Record<TrendGranularity, string> = {
  day: "Reservas por día",
  week: "Reservas por semana",
  month: "Reservas por mes",
};
