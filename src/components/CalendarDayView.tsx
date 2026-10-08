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

function buildColumns(targets: BookableTarget[], reservations: CalendarReservation[], day: Dayjs) {
  const byKey = new Map(targets.map((target) => [targetKey(target.type, target.id), target]));
  const sources = new Map<string, DayColumnSource>();
  for (const r of reservations) {
    const key = targetKey(r.type, r.targetId);
    if (sources.has(key)) continue;
    const target = byKey.get(key) ?? null;
    sources.set(key, {
      key,
      name: target?.name ?? r.targetName,
      type: r.type,
      allDay: target?.allDay ?? r.bookingMode === "Daily",
      target,
    });
  }

  return [...sources.values()]
    .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name, "es") : a.type === "Space" ? -1 : 1))
    .map((source) => {
      const own = reservations.filter((r) => targetKey(r.type, r.targetId) === source.key);
      return { source, placed: placeOnDay(own, day), allDay: placeAllDayOnDay(own, day) };
    })
    .filter((column) => column.placed.length > 0 || column.allDay.length > 0);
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

  const active = useMemo(() => buildColumns(targets, reservations, day), [targets, reservations, day]);

  const { startHour, endHour } = useMemo(
    () =>
      hourWindow(
        active.flatMap((column) => (column.source.target ? [column.source.target] : [])),
        active.flatMap((column) => column.placed),
        day.day(),
      ),
    [active, day],
  );

  if (active.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ p: 3 }}>
        {scope === "recursos"
          ? "No hay reservas de recursos este día."
          : scope === "espacios"
            ? "No hay reservas de espacios este día."
            : "No hay reservas este día."}
      </Typography>
    );
  }

  const zonedNow = dayjs(now).tz(timeZone);
  const isToday = toIsoDay(zonedNow) === toIsoDay(day);
  const allDayRows = Math.max(0, ...active.map((column) => column.allDay.length));

  const columns: TimeGridColumn[] = active.map(({ source, placed }) => ({
    key: source.key,
    highlight: false,
    strongNow: true,
    placed,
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
      isEmpty={false}
      allDayLayer={active.flatMap((column, index) =>
        column.allDay.map((item, row) => (
          <CalendarAllDayBar
            key={item.reservation.id}
            item={item}
            timeZone={timeZone}
            onSelect={onSelect}
            geometry={{
              top: allDayBarTop(row),
              height: ALL_DAY_BAR_HEIGHT,
              left: `calc(${(index * 100) / active.length}% + ${item.continuesBefore ? 0 : 3}px)`,
              width: `calc(${100 / active.length}% - ${(item.continuesBefore ? 0 : 3) + (item.continuesAfter ? 0 : 3)}px)`,
            }}
          />
        )),
      )}
    />
  );
}
