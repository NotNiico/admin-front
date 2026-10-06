import { useMemo } from "react";
import { Box, Typography, alpha } from "@mui/material";
import dayjs, { type Dayjs } from "dayjs";
import type { CalendarReservation } from "../services/dashboardEndpoints";
import { useMinuteClock } from "../hooks/useMinuteClock";
import { toIsoDay } from "../utils/calendar";
import {
  hourWindow,
  openWeekdays,
  placeAllDay,
  placeOnDay,
  type BookableTarget,
} from "../utils/calendarLayout";
import CalendarAllDayBar from "./CalendarAllDayBar";
import CalendarEventCard from "./CalendarEventCard";
import NowBadge from "./NowBadge";

const HOUR_HEIGHT = 60;
const GUTTER_WIDTH = 64;
const HEADER_HEIGHT = 56;
const COLUMN_MIN_WIDTH = 128;
const MIN_CARD_HEIGHT = 22;
const ALL_DAY_ROW_HEIGHT = 26;
const ALL_DAY_PADDING = 6;

interface CalendarWeekViewProps {
  days: Dayjs[];
  reservations: CalendarReservation[];
  timeZone: string;
  targets: BookableTarget[];
  showType: boolean;
}

const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

const labelShift = (index: number, count: number) => {
  if (index === 0) return "translateY(2px)";
  if (index === count - 1) return "translateY(calc(-100% - 2px))";
  return "translateY(-50%)";
};

export default function CalendarWeekView({
  days,
  reservations,
  timeZone,
  targets,
  showType,
}: CalendarWeekViewProps) {
  const now = useMinuteClock();

  const placedByDay = useMemo(
    () => days.map((day) => placeOnDay(reservations, day)),
    [days, reservations],
  );
  const { startHour, endHour } = useMemo(
    () => hourWindow(targets, placedByDay.flat()),
    [targets, placedByDay],
  );
  const openDays = useMemo(() => openWeekdays(targets), [targets]);
  const allDay = useMemo(() => placeAllDay(reservations, days), [reservations, days]);
  const hasAllDay = allDay.rows > 0;
  const allDayHeight = allDay.rows * ALL_DAY_ROW_HEIGHT + ALL_DAY_PADDING * 2;
  const bodyRow = hasAllDay ? 3 : 2;

  const hours = endHour - startHour;
  const bodyHeight = hours * HOUR_HEIGHT;
  const hourMarks = Array.from({ length: hours + 1 }, (_, i) => startHour + i);
  const offset = (minutes: number) =>
    ((minutes - startHour * 60) / 60) * HOUR_HEIGHT;

  const zonedNow = dayjs(now).tz(timeZone);
  const todayIso = toIsoDay(zonedNow);
  const nowMinutes = zonedNow.hour() * 60 + zonedNow.minute();
  const todayIndex = days.findIndex((day) => toIsoDay(day) === todayIso);
  const showNow =
    todayIndex >= 0 &&
    nowMinutes >= startHour * 60 &&
    nowMinutes <= endHour * 60;
  const isEmpty = !hasAllDay && placedByDay.every((day) => day.length === 0);

  return (
    <Box sx={{ overflowX: "auto" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: `${GUTTER_WIDTH}px repeat(${days.length}, minmax(${COLUMN_MIN_WIDTH}px, 1fr))`,
          gridTemplateRows: hasAllDay
            ? `${HEADER_HEIGHT}px ${allDayHeight}px ${bodyHeight}px`
            : `${HEADER_HEIGHT}px ${bodyHeight}px`,
          minWidth: GUTTER_WIDTH + days.length * COLUMN_MIN_WIDTH,
        }}
      >
        <Box
          sx={{
            gridRow: 1,
            gridColumn: 1,
            borderRight: 1,
            borderBottom: 1,
            borderColor: "divider",
          }}
        />

        {days.map((day, index) => {
          const isToday = index === todayIndex;
          return (
            <Box
              key={`head-${toIsoDay(day)}`}
              sx={{
                gridRow: 1,
                gridColumn: index + 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderBottom: 1,
                borderRight: index < days.length - 1 ? 1 : 0,
                borderColor: "divider",
                bgcolor: isToday ? "action.hover" : "transparent",
              }}
            >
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
            </Box>
          );
        })}

        {hasAllDay && (
          <>
            <Box
              sx={{
                gridRow: 2,
                gridColumn: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                pr: 1.25,
                borderRight: 1,
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <Typography variant="metaText" sx={{ color: "text.disabled", textAlign: "right", lineHeight: "14px" }}>
                Todo el día
              </Typography>
            </Box>
            {days.map((day, index) => (
              <Box
                key={`all-day-${toIsoDay(day)}`}
                sx={{
                  gridRow: 2,
                  gridColumn: index + 2,
                  borderBottom: 1,
                  borderRight: index < days.length - 1 ? 1 : 0,
                  borderColor: "divider",
                }}
              />
            ))}
            <Box sx={{ gridRow: 2, gridColumn: "2 / -1", position: "relative" }}>
              {allDay.items.map((item) => (
                <CalendarAllDayBar
                  key={item.reservation.id}
                  item={item}
                  timeZone={timeZone}
                  geometry={{
                    top: ALL_DAY_PADDING + item.row * ALL_DAY_ROW_HEIGHT + 1,
                    height: ALL_DAY_ROW_HEIGHT - 4,
                    left: `calc(${(item.startIndex * 100) / days.length}% + ${item.continuesBefore ? 0 : 3}px)`,
                    width: `calc(${((item.endIndex - item.startIndex + 1) * 100) / days.length}% - ${
                      (item.continuesBefore ? 0 : 3) + (item.continuesAfter ? 0 : 3)
                    }px)`,
                  }}
                />
              ))}
            </Box>
          </>
        )}

        <Box
          sx={{
            gridRow: bodyRow,
            gridColumn: 1,
            position: "relative",
            borderRight: 1,
            borderColor: "divider",
          }}
        >
          {hourMarks.map((hour, index) => (
            <Typography
              key={hour}
              variant="metaText"
              sx={{
                position: "absolute",
                top: offset(hour * 60),
                right: 10,
                transform: labelShift(index, hourMarks.length),
                color: "text.disabled",
              }}
            >
              {hourLabel(hour)}
            </Typography>
          ))}
          {showNow && (
            <Box
              sx={{
                position: "absolute",
                top: offset(nowMinutes),
                right: 4,
                transform: "translateY(-50%)",
                zIndex: 3,
              }}
            >
              <NowBadge clock={zonedNow.format("HH:mm")} />
            </Box>
          )}
        </Box>

        {days.map((day, index) => {
          const closed = openDays !== null && !openDays.has(day.day());
          const isToday = index === todayIndex;
          return (
            <Box
              key={`body-${toIsoDay(day)}`}
              sx={(theme) => ({
                gridRow: bodyRow,
                gridColumn: index + 2,
                position: "relative",
                borderRight:
                  index < days.length - 1
                    ? `1px solid ${theme.palette.divider}`
                    : 0,
                backgroundImage: closed
                  ? `repeating-linear-gradient(135deg, transparent 0 7px, ${alpha(theme.palette.text.primary, 0.05)} 7px 8px)`
                  : "none",
              })}
            >
              {hourMarks.slice(1, -1).map((hour) => (
                <Box
                  key={hour}
                  sx={{
                    position: "absolute",
                    top: offset(hour * 60),
                    left: 0,
                    right: 0,
                    borderTop: 1,
                    borderColor: "divider",
                  }}
                />
              ))}

              {placedByDay[index].map((item) => {
                const height = Math.max(
                  ((item.endMin - item.startMin) / 60) * HOUR_HEIGHT - 2,
                  MIN_CARD_HEIGHT,
                );
                return (
                  <CalendarEventCard
                    key={item.reservation.id}
                    reservation={item.reservation}
                    timeZone={timeZone}
                    height={height}
                    showType={showType}
                    geometry={{
                      top: offset(item.startMin) + 1,
                      height,
                      left: `calc(${(item.lane * 100) / item.lanes}% + 3px)`,
                      width: `calc(${100 / item.lanes}% - 6px)`,
                    }}
                  />
                );
              })}

              {showNow && (
                <Box
                  sx={(theme) => ({
                    position: "absolute",
                    top: offset(nowMinutes),
                    left: 0,
                    right: 0,
                    height: "2px",
                    transform: "translateY(-50%)",
                    background: isToday
                      ? theme.palette.brand.gradient
                      : alpha(theme.palette.primary.main, 0.35),
                    pointerEvents: "none",
                    zIndex: 2,
                  })}
                />
              )}
            </Box>
          );
        })}

        {isEmpty && (
          <Box
            sx={{
              gridRow: bodyRow,
              gridColumn: "2 / -1",
              display: "flex",
              justifyContent: "center",
              pt: 6,
              pointerEvents: "none",
              zIndex: 1,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              No hay reservas en este período.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
