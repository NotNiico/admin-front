import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/es";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

export type CalendarView = "dia" | "semana" | "mes";
export type CalendarScope = "todas" | "espacios" | "recursos";
export type CalendarStatusFilter = "todas" | "confirmadas" | "pendientes";

export const VIEWS: { value: CalendarView; label: string }[] = [
  { value: "dia", label: "Día" },
  { value: "semana", label: "Semana" },
  { value: "mes", label: "Mes" },
];

export const SCOPE_TYPE: Record<CalendarScope, "Space" | "Resource" | undefined> = {
  todas: undefined,
  espacios: "Space",
  recursos: "Resource",
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const toIsoDay = (day: Dayjs) => day.format("YYYY-MM-DD");

export function parseIsoDay(value: string | null): Dayjs | null {
  if (!value || !ISO_DATE.test(value)) return null;
  const day = dayjs(value);
  return day.isValid() && toIsoDay(day) === value ? day : null;
}

export const today = () => dayjs().startOf("day");

function startOfWeek(day: Dayjs): Dayjs {
  return day.startOf("day").subtract((day.day() + 6) % 7, "day");
}

export function visibleRange(view: CalendarView, anchor: Dayjs): { from: Dayjs; to: Dayjs } {
  if (view === "dia") return { from: anchor.startOf("day"), to: anchor.startOf("day") };
  if (view === "semana") {
    const from = startOfWeek(anchor);
    return { from, to: from.add(6, "day") };
  }
  const from = startOfWeek(anchor.startOf("month"));
  const to = startOfWeek(anchor.endOf("month")).add(6, "day");
  return { from, to };
}

const STEP_UNIT: Record<CalendarView, "day" | "week" | "month"> = {
  dia: "day",
  semana: "week",
  mes: "month",
};

export const shiftAnchor = (view: CalendarView, anchor: Dayjs, step: 1 | -1) =>
  anchor.add(step, STEP_UNIT[view]);

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const shortDay = (day: Dayjs) => day.locale("es").format("D MMM").replace(".", "");

export function periodTitle(view: CalendarView, anchor: Dayjs): string {
  const es = anchor.locale("es");
  if (view === "dia") return capitalize(es.format("dddd D [de] MMMM"));
  return capitalize(es.format("MMMM YYYY"));
}

export function rangeLabel(view: CalendarView, anchor: Dayjs): string {
  if (view === "dia") return `${shortDay(anchor)} ${anchor.year()}`;
  if (view === "mes") {
    const first = anchor.startOf("month");
    return `${shortDay(first)} – ${shortDay(first.endOf("month"))} ${first.year()}`;
  }
  const { from, to } = visibleRange(view, anchor);
  return `${shortDay(from)} – ${shortDay(to)} ${to.year()}`;
}

export function zonedDays(from: Dayjs, to: Dayjs, timeZone: string): Dayjs[] {
  const days: Dayjs[] = [];
  for (let day = from; !day.isAfter(to, "day"); day = day.add(1, "day")) {
    days.push(dayjs.tz(toIsoDay(day), timeZone));
  }
  return days;
}

export const zonedNow = (timeZone: string) => dayjs().tz(timeZone);

export const clockIn = (iso: string, timeZone: string) => dayjs(iso).tz(timeZone).format("HH:mm");

export const dayMonthIn = (iso: string, timeZone: string) => dayjs(iso).tz(timeZone).format("DD/MM");

export function isInRange(day: Dayjs, view: CalendarView, anchor: Dayjs): boolean {
  const { from, to } = visibleRange(view, anchor);
  return !day.isBefore(from, "day") && !day.isAfter(to, "day");
}
