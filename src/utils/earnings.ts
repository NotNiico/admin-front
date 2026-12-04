import dayjs from "dayjs";
import "dayjs/locale/es";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import type { EarningsKind, EarningsMovementDto, EarningsQuery } from "../services/earningsEndpoints";
import { formatPesos } from "./coworkingRates";

dayjs.extend(utc);
dayjs.extend(timezone);

const SERVER_FORMAT = "YYYY-MM-DDTHH:mm:ss";
export const DAY_FORMAT = "YYYY-MM-DD";
const PERIOD_SEPARATOR = "_";
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export const MAX_RANGE_DAYS = 366;

export interface DayRange {
  start: string;
  end: string;
}

export const KIND_LABEL: Record<EarningsKind, string> = {
  Sale: "Cobro",
  Refund: "Reembolso",
  Payout: "Liquidación",
};

const today = (timeZone: string) => dayjs().tz(timeZone);

const range = (start: dayjs.Dayjs, end: dayjs.Dayjs): DayRange => ({
  start: start.format(DAY_FORMAT),
  end: end.format(DAY_FORMAT),
});

export const currentMonthRange = (timeZone: string) => range(today(timeZone).startOf("month"), today(timeZone));

export interface RangePreset {
  label: string;
  range: (timeZone: string) => DayRange;
}

export const RANGE_PRESETS: RangePreset[] = [
  { label: "Este mes", range: currentMonthRange },
  {
    label: "Mes anterior",
    range: (tz) => {
      const month = today(tz).subtract(1, "month");
      return range(month.startOf("month"), month.endOf("month"));
    },
  },
  { label: "Últimos 7 días", range: (tz) => range(today(tz).subtract(6, "day"), today(tz)) },
  { label: "Últimos 30 días", range: (tz) => range(today(tz).subtract(29, "day"), today(tz)) },
  { label: "Este año", range: (tz) => range(today(tz).startOf("year"), today(tz)) },
];

export const RESERVATION_RANGE_PRESETS: RangePreset[] = [
  { label: "Hoy", range: (tz) => range(today(tz), today(tz)) },
  { label: "Próximos 7 días", range: (tz) => range(today(tz), today(tz).add(6, "day")) },
  { label: "Este mes", range: (tz) => range(today(tz).startOf("month"), today(tz).endOf("month")) },
  {
    label: "Mes anterior",
    range: (tz) => {
      const month = today(tz).subtract(1, "month");
      return range(month.startOf("month"), month.endOf("month"));
    },
  },
];

export const sameRange = (a: DayRange, b: DayRange) => a.start === b.start && a.end === b.end;

export const encodePeriod = (r: DayRange) => `${r.start}${PERIOD_SEPARATOR}${r.end}`;

export function decodePeriod(value: string, timeZone: string): DayRange {
  const [start, end] = value.split(PERIOD_SEPARATOR);
  const valid =
    ISO_DAY.test(start ?? "") &&
    ISO_DAY.test(end ?? "") &&
    !dayjs(end).isBefore(dayjs(start)) &&
    dayjs(end).diff(dayjs(start), "day") < MAX_RANGE_DAYS;
  return valid ? { start, end } : currentMonthRange(timeZone);
}

const shortDay = (day: string) => dayjs(day).locale("es").format("D MMM YYYY");

export const rangeLabel = (r: DayRange) =>
  r.start === r.end ? shortDay(r.start) : `${shortDay(r.start)} – ${shortDay(r.end)}`;

export const periodQuery = (period: DayRange, timeZone: string) => ({
  from: dayjs.tz(period.start, timeZone).utc().format(SERVER_FORMAT),
  to: dayjs.tz(period.end, timeZone).add(1, "day").utc().format(SERVER_FORMAT),
});

export function earningsQuery(period: DayRange, spaceId: string, timeZone: string): EarningsQuery {
  return {
    ...periodQuery(period, timeZone),
    ...(spaceId ? { spaceId: Number(spaceId) } : {}),
  };
}

export function parsePercent(value: string | number | boolean | undefined): number | null {
  const text = String(value ?? "").trim().replace(",", ".");
  if (!text) return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : NaN;
}

export function commissionError(value: string | number | boolean | undefined): string | undefined {
  const percent = parsePercent(value);
  if (percent === null) return undefined;
  if (Number.isNaN(percent) || percent < 0 || percent > 30) return "Entre 0 y 30, o vacío para usar el porcentaje por defecto";
  return undefined;
}

export const formatDateTime = (iso: string, timeZone: string) =>
  dayjs(iso).tz(timeZone).format("DD/MM/YYYY HH:mm");

export const formatLongDay = (iso: string, timeZone: string) =>
  dayjs(iso).tz(timeZone).locale("es").format("D [de] MMMM");

export const formatLongDate = (iso: string, timeZone: string) =>
  dayjs(iso).tz(timeZone).locale("es").format("D [de] MMMM [de] YYYY");

export function reservationSlot(m: EarningsMovementDto, timeZone: string): string | null {
  if (!m.startTime || !m.endTime) return null;
  const start = dayjs(m.startTime).tz(timeZone);
  const end = dayjs(m.endTime).tz(timeZone);
  return `${start.format("DD/MM")} · ${start.format("HH:mm")} a ${end.format("HH:mm")}`;
}

export const formatAmount = (amount: number) =>
  amount < 0 ? `-${formatPesos(-amount)}` : formatPesos(amount);

export const formatPercent = (value: number) =>
  `${value.toLocaleString("es-AR", { maximumFractionDigits: 2 })} %`;

export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
