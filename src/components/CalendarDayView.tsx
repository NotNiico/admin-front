import { useMemo } from "react";
import { Typography } from "@mui/material";
import dayjs, { type Dayjs } from "dayjs";
import type { CalendarReservation } from "../services/dashboardEndpoints";
import { useMinuteClock } from "../hooks/useMinuteClock";
import { toIsoDay, type CalendarScope } from "../utils/calendar";
import {
  ALL_DAY_BAR_HEIGHT,
  allDayBarTop,
  closedRanges,
  hourWindow,
  placeAllDayOnDay,
  placeOnDay,
  type BookableTarget,
} from "../utils/calendarLayout";
import CalendarAllDayBar from "./CalendarAllDayBar";
import CalendarTimeGrid, { type TimeGridColumn } from "./CalendarTimeGrid";

const COLUMN_MIN_WIDTH = 150;

interface CalendarDayViewProps {
  day: Dayjs;
  reservations: CalendarReservation[];
  timeZone: string;
  targets: BookableTarget[];
  scope: CalendarScope;
  onSelect: (reservation: CalendarReservation) => void;
}

interface DayColumnSource {
  key: string;
  name: string;
  type: "Space" | "Resource";
  allDay: boolean;
  target: BookableTarget | null;
}

const targetKey = (type: string, id: number) => `${type}:${id}`;

function buildSources(targets: BookableTarget[], reservations: CalendarReservation[]): DayColumnSource[] {
  const sources = new Map<string, DayColumnSource>();
  for (const target of targets) {
    sources.set(targetKey(target.type, target.id), {
      key: targetKey(target.type, target.id),
      name: target.name,
      type: target.type,
      allDay: target.allDay,
      target,
    });
  }
  for (const r of reservations) {
    const key = targetKey(r.type, r.targetId);
    if (!sources.has(key))
      sources.set(key, { key, name: r.targetName, type: r.type, allDay: r.bookingMode === "Daily", target: null });
  }
  return [...sources.values()].sort(
    (a, b) => (a.type === b.type ? a.name.localeCompare(b.name, "es") : a.type === "Space" ? -1 : 1),
  );
}

const typeCaption = (source: DayColumnSource) =>
  source.type === "Space" ? "Espacio" : source.allDay ? "Recurso · por días" : "Recurso";

export default function CalendarDayView({
  day,
  reservations,
  timeZone,
  targets,
  scope,
  onSelect,
}: CalendarDayViewProps) {
  const now = useMinuteClock();

  const sources = useMemo(() => buildSources(targets, reservations), [targets, reservations]);

  const perColumn = useMemo(
    () =>
      sources.map((source) => {
        const own = reservations.filter((r) => targetKey(r.type, r.targetId) === source.key);
        return { placed: placeOnDay(own, day), allDay: placeAllDayOnDay(own, day) };
      }),
    [sources, reservations, day],
  );

  const { startHour, endHour } = useMemo(
    () => hourWindow(targets, perColumn.flatMap((c) => c.placed), day.day()),
    [targets, perColumn, day],
  );

  if (sources.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ p: 3 }}>
        {scope === "recursos"
          ? "No hay recursos activos."
          : scope === "espacios"
            ? "No hay espacios activos."
            : "No hay espacios ni recursos activos."}
      </Typography>
    );
  }

  const zonedNow = dayjs(now).tz(timeZone);
  const isToday = toIsoDay(zonedNow) === toIsoDay(day);
  const allDayRows = Math.max(0, ...perColumn.map((c) => c.allDay.length));

  const columns: TimeGridColumn[] = sources.map((source, index) => ({
    key: source.key,
    highlight: false,
    strongNow: true,
    placed: perColumn[index].placed,
    shaded: source.target ? closedRanges(source.target, day.day()) : [],
    header: (
      <>
        <Typography variant="body2" noWrap sx={{ fontWeight: 600, maxWidth: "100%" }}>
          {source.name}
        </Typography>
        <Typography variant="metaText" noWrap sx={{ color: "text.disabled" }}>
          {typeCaption(source)}
        </Typography>
      </>
    ),
  }));

  return (
    <CalendarTimeGrid
      columns={columns}
      columnMinWidth={COLUMN_MIN_WIDTH}
      startHour={startHour}
      endHour={endHour}
      timeZone={timeZone}
      showType={false}
      now={isToday ? { minutes: zonedNow.hour() * 60 + zonedNow.minute(), clock: zonedNow.format("HH:mm") } : null}
      allDayRows={allDayRows}
      onSelect={onSelect}
      isEmpty={perColumn.every((c) => c.placed.length === 0 && c.allDay.length === 0)}
      allDayLayer={perColumn.flatMap((column, index) =>
        column.allDay.map((item, row) => (
          <CalendarAllDayBar
            key={item.reservation.id}
            item={item}
            timeZone={timeZone}
            onSelect={onSelect}
            geometry={{
              top: allDayBarTop(row),
              height: ALL_DAY_BAR_HEIGHT,
              left: `calc(${(index * 100) / sources.length}% + ${item.continuesBefore ? 0 : 3}px)`,
              width: `calc(${100 / sources.length}% - ${(item.continuesBefore ? 0 : 3) + (item.continuesAfter ? 0 : 3)}px)`,
            }}
          />
        )),
      )}
    />
  );
}
