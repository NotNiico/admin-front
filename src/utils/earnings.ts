import dayjs from "dayjs";
import "dayjs/locale/es";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import type { EarningsKind, EarningsMovementDto, EarningsQuery } from "../services/earningsEndpoints";
import { formatPesos } from "./coworkingRates";

dayjs.extend(utc);
dayjs.extend(timezone);

const SERVER_FORMAT = "YYYY-MM-DDTHH:mm:ss";
const MONTH_KEY = "YYYY-MM";

export const MONTHS_BACK = 11;

export const KIND_LABEL: Record<EarningsKind, string> = {
  Sale: "Cobro",
  Refund: "Reembolso",
  Payout: "Liquidación",
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const monthLabel = (key: string, timeZone: string) =>
  capitalize(dayjs.tz(`${key}-01`, timeZone).locale("es").format("MMMM YYYY"));

export const currentMonthKey = (timeZone: string) => dayjs().tz(timeZone).format(MONTH_KEY);

export const pastMonthOptions = (timeZone: string) => {
  const current = dayjs().tz(timeZone).startOf("month");
  return Array.from({ length: MONTHS_BACK }, (_, i) => {
    const key = current.subtract(i + 1, "month").format(MONTH_KEY);
    return { value: key, label: monthLabel(key, timeZone) };
  });
};

export function earningsQuery(monthKey: string, spaceId: string, timeZone: string): EarningsQuery {
  const query: EarningsQuery = spaceId ? { spaceId: Number(spaceId) } : {};
  if (!monthKey) return query;

  const start = dayjs.tz(`${monthKey}-01`, timeZone);
  return {
    ...query,
    from: start.utc().format(SERVER_FORMAT),
    to: start.add(1, "month").utc().format(SERVER_FORMAT),
  };
}

export const formatDateTime = (iso: string, timeZone: string) =>
  dayjs(iso).tz(timeZone).format("DD/MM/YYYY HH:mm");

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
