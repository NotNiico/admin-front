import type { DayReservation } from "../services/dashboardEndpoints";

const DEFAULT_START = 8;
const DEFAULT_END = 20;

export interface DayBlock {
  id: number;
  user: string;
  pending: boolean;
  approvalId: number | null;
  startH: number;
  endH: number;
  lane: number;
  timeLabel: string;
}

export interface DayRow {
  key: string;
  name: string;
  isResource: boolean;
  blocks: DayBlock[];
  lanes: number;
  firstStart: number;
}

export const fmtTime = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export function buildDayBoard(reservations: DayReservation[], reference: Date) {
  const midnight = new Date(reference);
  midnight.setHours(0, 0, 0, 0);
  const toHours = (iso: string) =>
    (new Date(iso).getTime() - midnight.getTime()) / 3600000;

  const groups = new Map<string, DayRow>();

  for (const r of reservations) {
    if (r.status !== "Pending" && r.status !== "Confirmed") continue;

    const startH = Math.max(toHours(r.startTime), 0);
    const endH = Math.min(toHours(r.endTime), 24);
    if (endH <= startH) continue;

    const key = `${r.type}:${r.targetName}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        name: r.targetName,
        isResource: r.type === "Resource",
        blocks: [],
        lanes: 1,
        firstStart: startH,
      });
    }
    const row = groups.get(key)!;
    row.firstStart = Math.min(row.firstStart, startH);
    row.blocks.push({
      id: r.id,
      user: r.userFullName,
      pending: r.status === "Pending",
      approvalId: r.approvalId,
      startH,
      endH,
      lane: 0,
      timeLabel: `${fmtTime(r.startTime)} – ${fmtTime(r.endTime)}`,
    });
  }

  const rows = [...groups.values()].sort((a, b) => a.firstStart - b.firstStart);

  for (const row of rows) {
    row.blocks.sort((a, b) => a.startH - b.startH);
    const laneEnds: number[] = [];
    for (const block of row.blocks) {
      let lane = laneEnds.findIndex((end) => end <= block.startH);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(0);
      }
      laneEnds[lane] = block.endH;
      block.lane = lane;
    }
    row.lanes = laneEnds.length;
  }

  let windowStart = DEFAULT_START;
  let windowEnd = DEFAULT_END;
  for (const row of rows) {
    for (const b of row.blocks) {
      windowStart = Math.min(windowStart, Math.floor(b.startH));
      windowEnd = Math.max(windowEnd, Math.ceil(b.endH));
    }
  }

  return { rows, windowStart, windowEnd };
}
