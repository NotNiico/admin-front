import { useMemo } from "react";
import { Typography } from "@mui/material";
import dayjs, { type Dayjs } from "dayjs";
import type { CalendarReservation } from "../services/dashboardEndpoints";
import { useMinuteClock } from "../hooks/useMinuteClock";
import { toIsoDay } from "../utils/calendar";
import {
  ALL_DAY_BAR_HEIGHT,
  allDayBarTop,
  hourWindow,
  openWeekdays,
  placeAllDay,
  placeOnDay,
  type BookableTarget,
} from "../utils/calendarLayout";
import CalendarAllDayBar from "./CalendarAllDayBar";
import CalendarTimeGrid, { type TimeGridColumn } from "./CalendarTimeGrid";

const COLUMN_MIN_WIDTH = 128;
const FULL_DAY = [{ fromMin: 0, toMin: 1440 }];

interface CalendarWeekViewProps {
  days: Dayjs[];
  reservations: CalendarReservation[];
  timeZone: string;
  targets: BookableTarget[];
  showType: boolean;
  onSelect: (reservation: CalendarReservation) => void;
}

export default function CalendarWeekView({
  days,
  reservations,
  timeZone,
  targets,
  showType,
  onSelect,
}: CalendarWeekViewProps) {
  const now = useMinuteClock();

  const placedByDay = useMemo(() => days.map((day) => placeOnDay(reservations, day)), [days, reservations]);
  const { startHour, endHour } = useMemo(() => hourWindow(targets, placedByDay.flat()), [targets, placedByDay]);
  const openDays = useMemo(() => openWeekdays(targets), [targets]);
  const allDay = useMemo(() => placeAllDay(reservations, days), [reservations, days]);

  const zonedNow = dayjs(now).tz(timeZone);
  const todayIso = toIsoDay(zonedNow);
  const todayIndex = days.findIndex((day) => toIsoDay(day) === todayIso);

  const columns: TimeGridColumn[] = days.map((day, index) => {
    const isToday = index === todayIndex;
    return {
      key: toIsoDay(day),
      highlight: isToday,
      strongNow: isToday,
      placed: placedByDay[index],
      shaded: openDays !== null && !openDays.has(day.day()) ? FULL_DAY : [],
      header: (
        <Typography
          variant="metaText"
          sx={{
            textTransform: "uppercase",
            letterSpacing: 1,
            fontWeight: isToday ? 700 : 500,
            color: isToday ? "text.primary" : "text.secondary",
          }}
        >
          {day.locale("es").format("ddd D").replace(".", "")}
        </Typography>
      ),
    };
  });

  return (
    <CalendarTimeGrid
      columns={columns}
      columnMinWidth={COLUMN_MIN_WIDTH}
      startHour={startHour}
      endHour={endHour}
      timeZone={timeZone}
      showType={showType}
      now={
        todayIndex >= 0
          ? { minutes: zonedNow.hour() * 60 + zonedNow.minute(), clock: zonedNow.format("HH:mm") }
          : null
      }
      allDayRows={allDay.rows}
      onSelect={onSelect}
      isEmpty={allDay.rows === 0 && placedByDay.every((day) => day.length === 0)}
      allDayLayer={allDay.items.map((item) => {
        const leftGap = item.continuesBefore ? 0 : 3;
        const rightGap = item.continuesAfter ? 0 : 3;
        return (
          <CalendarAllDayBar
            key={item.reservation.id}
            item={item}
            timeZone={timeZone}
            onSelect={onSelect}
            geometry={{
              top: allDayBarTop(item.row),
              height: ALL_DAY_BAR_HEIGHT,
              left: `calc(${(item.startIndex * 100) / days.length}% + ${leftGap}px)`,
              width: `calc(${((item.endIndex - item.startIndex + 1) * 100) / days.length}% - ${leftGap + rightGap}px)`,
            }}
          />
        );
      })}
    />
  );
}
