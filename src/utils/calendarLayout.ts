import dayjs, { type Dayjs } from "dayjs";
import type { CalendarReservation } from "../services/dashboardEndpoints";
import type { BusinessHoursDto } from "../services/spaceEndpoints";

export const ALL_DAY_ROW_HEIGHT = 26;
export const ALL_DAY_PADDING = 6;

export const allDayBarTop = (row: number) => ALL_DAY_PADDING + row * ALL_DAY_ROW_HEIGHT + 1;
export const ALL_DAY_BAR_HEIGHT = ALL_DAY_ROW_HEIGHT - 4;

export const MONTH_ITEM_HEIGHT = 20;

const DEFAULT_START_HOUR = 8;
const DEFAULT_END_HOUR = 20;
const MINUTES_PER_DAY = 1440;

export interface PlacedReservation {
  reservation: CalendarReservation;
  startMin: number;
  endMin: number;
  lane: number;
  lanes: number;
}

export interface BookableTarget {
  id: number;
  name: string;
  type: "Space" | "Resource";
  allDay: boolean;
  businessHours: BusinessHoursDto[];
}

export interface MinuteRange {
  fromMin: number;
  toMin: number;
}

export const isAllDay = (reservation: Pick<Partial<CalendarReservation>, "bookingMode">) =>
  reservation.bookingMode === "Daily";

export function assignLanes<T extends { startMin: number; endMin: number; lane: number; lanes: number }>(
  items: T[],
): T[] {
  const sorted = [...items].sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);
  let cluster: T[] = [];
  let clusterEnd = -1;
  let laneEnds: number[] = [];

  const closeCluster = () => {
    for (const item of cluster) item.lanes = laneEnds.length;
    cluster = [];
    laneEnds = [];
  };

  for (const item of sorted) {
    if (cluster.length > 0 && item.startMin >= clusterEnd) closeCluster();
    let lane = laneEnds.findIndex((end) => end <= item.startMin);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(0);
    }
    laneEnds[lane] = item.endMin;
    item.lane = lane;
    cluster.push(item);
    clusterEnd = Math.max(clusterEnd, item.endMin);
  }
  closeCluster();

  return sorted;
}

export function placeOnDay(reservations: CalendarReservation[], dayStart: Dayjs): PlacedReservation[] {
  const dayEnd = dayStart.add(1, "day");
  const placed: PlacedReservation[] = [];

  for (const reservation of reservations) {
    if (isAllDay(reservation)) continue;
    const start = dayjs(reservation.startTime);
    const end = dayjs(reservation.endTime);
    if (!start.isBefore(dayEnd) || !end.isAfter(dayStart)) continue;

    const startMin = Math.max(0, start.diff(dayStart, "minute"));
    const endMin = Math.min(MINUTES_PER_DAY, end.diff(dayStart, "minute"));
    if (endMin <= startMin) continue;

    placed.push({ reservation, startMin, endMin, lane: 0, lanes: 1 });
  }

  return assignLanes(placed);
}

export interface PlacedAllDay {
  reservation: CalendarReservation;
  startIndex: number;
  endIndex: number;
  row: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

export function placeAllDay(reservations: CalendarReservation[], days: Dayjs[]) {
  const items: PlacedAllDay[] = [];
  if (days.length === 0) return { items, rows: 0 };

  const first = days[0];
  const afterLast = days[days.length - 1].add(1, "day");
  const indexOf = (instant: Dayjs) => {
    if (instant.isBefore(first)) return -1;
    const index = days.findIndex((day, i) => instant.isBefore(days[i + 1] ?? afterLast) && !instant.isBefore(day));
    return index === -1 ? days.length : index;
  };

  for (const reservation of reservations) {
    if (!isAllDay(reservation)) continue;
    const start = dayjs(reservation.startTime);
    const end = dayjs(reservation.endTime);
    if (!start.isBefore(afterLast) || !end.isAfter(first)) continue;

    const rawStart = indexOf(start);
    const rawEnd = indexOf(end.subtract(1, "minute"));
    items.push({
      reservation,
      startIndex: Math.max(0, rawStart),
      endIndex: Math.min(days.length - 1, rawEnd),
      row: 0,
      continuesBefore: rawStart < 0,
      continuesAfter: rawEnd > days.length - 1,
    });
  }

  items.sort((a, b) => a.startIndex - b.startIndex || b.endIndex - a.endIndex);
  const rowEnds: number[] = [];
  for (const item of items) {
    let row = rowEnds.findIndex((end) => end < item.startIndex);
    if (row === -1) {
      row = rowEnds.length;
      rowEnds.push(0);
    }
    rowEnds[row] = item.endIndex;
    item.row = row;
  }

  return { items, rows: rowEnds.length };
}

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export function hourWindow(targets: BookableTarget[], placed: PlacedReservation[], dayOfWeek?: number) {
  let startMin = Infinity;
  let endMin = -Infinity;

  for (const target of targets) {
    if (target.allDay) continue;
    for (const hours of target.businessHours) {
      if (!hours.isOpen) continue;
      if (dayOfWeek !== undefined && hours.dayOfWeek !== dayOfWeek) continue;
      startMin = Math.min(startMin, toMinutes(hours.openTime));
      endMin = Math.max(endMin, toMinutes(hours.closeTime));
    }
  }

  if (!Number.isFinite(startMin)) {
    startMin = DEFAULT_START_HOUR * 60;
    endMin = DEFAULT_END_HOUR * 60;
  }

  for (const item of placed) {
    startMin = Math.min(startMin, item.startMin);
    endMin = Math.max(endMin, item.endMin);
  }

  return { startHour: Math.floor(startMin / 60), endHour: Math.ceil(endMin / 60) };
}

export function closedRanges(target: BookableTarget, dayOfWeek: number): MinuteRange[] {
  const hours = target.businessHours.find((h) => h.dayOfWeek === dayOfWeek);
  if (!hours) return [];
  if (!hours.isOpen) return [{ fromMin: 0, toMin: MINUTES_PER_DAY }];
  return [
    { fromMin: 0, toMin: toMinutes(hours.openTime) },
    { fromMin: toMinutes(hours.closeTime), toMin: MINUTES_PER_DAY },
  ];
}

export function placeAllDayOnDay(reservations: CalendarReservation[], dayStart: Dayjs) {
  const dayEnd = dayStart.add(1, "day");
  return reservations
    .filter((r) => isAllDay(r) && dayjs(r.startTime).isBefore(dayEnd) && dayjs(r.endTime).isAfter(dayStart))
    .map((reservation) => ({
      reservation,
      continuesBefore: dayjs(reservation.startTime).isBefore(dayStart),
      continuesAfter: dayjs(reservation.endTime).isAfter(dayEnd),
    }));
}

export function openWeekdays(targets: BookableTarget[]): Set<number> | null {
  if (targets.length === 0) return null;
  const open = new Set<number>();
  for (const target of targets) {
    for (const hours of target.businessHours) {
      if (hours.isOpen) open.add(hours.dayOfWeek);
    }
  }
  return open;
}
