import { useMemo } from "react";
import { Box, Button, ButtonBase, Stack, Typography, alpha } from "@mui/material";
import dayjs, { type Dayjs } from "dayjs";
import type { CalendarReservation } from "../services/dashboardEndpoints";
import { useMinuteClock } from "../hooks/useMinuteClock";
import { toIsoDay } from "../utils/calendar";
import {
  MONTH_ITEM_HEIGHT,
  openWeekdays,
  placeAllDay,
  placeOnDay,
  type BookableTarget,
} from "../utils/calendarLayout";
import CalendarAllDayBar from "./CalendarAllDayBar";
import CalendarMonthItem from "./CalendarMonthItem";

const WEEKDAY_HEADER_HEIGHT = 36;
const DAY_NUMBER_HEIGHT = 30;
const BAR_ROW_HEIGHT = 22;
const MIN_VISIBLE_ITEMS = 3;
const CELL_PADDING = 6;
const COLUMN_MIN_WIDTH = 112;

interface CalendarMonthViewProps {
  days: Dayjs[];
  month: number;
  reservations: CalendarReservation[];
  timeZone: string;
  targets: BookableTarget[];
  onSelect: (reservation: CalendarReservation) => void;
  onOpenDay: (isoDay: string) => void;
}

export default function CalendarMonthView({
  days,
  month,
  reservations,
  timeZone,
  targets,
  onSelect,
  onOpenDay,
}: CalendarMonthViewProps) {
  const now = useMinuteClock();
  const todayIso = toIsoDay(dayjs(now).tz(timeZone));
  const openDays = useMemo(() => openWeekdays(targets), [targets]);

  const weeks = useMemo(() => {
    const chunks: Dayjs[][] = [];
    for (let i = 0; i < days.length; i += 7) chunks.push(days.slice(i, i + 7));
    return chunks.map((week) => ({
      days: week,
      allDay: placeAllDay(reservations, week),
      perDay: week.map((day) =>
        placeOnDay(reservations, day)
          .sort((a, b) => a.startMin - b.startMin)
          .map((item) => item.reservation),
      ),
    }));
  }, [days, reservations]);

  return (
    <Box sx={{ overflowX: "auto" }}>
      <Box sx={{ minWidth: 7 * COLUMN_MIN_WIDTH }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: `repeat(7, minmax(${COLUMN_MIN_WIDTH}px, 1fr))`,
            height: WEEKDAY_HEADER_HEIGHT,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          {days.slice(0, 7).map((day) => (
            <Stack key={day.day()} sx={{ justifyContent: "center", alignItems: "center" }}>
              <Typography variant="metaText" sx={{ textTransform: "uppercase", letterSpacing: 1, fontWeight: 500 }}>
                {day.locale("es").format("ddd").replace(".", "")}
              </Typography>
            </Stack>
          ))}
        </Box>

        {weeks.map((week, weekIndex) => {
          const barsHeight = week.allDay.rows * BAR_ROW_HEIGHT;
          const rowHeight = DAY_NUMBER_HEIGHT + barsHeight + MIN_VISIBLE_ITEMS * MONTH_ITEM_HEIGHT + CELL_PADDING * 2;
          const capacity = Math.floor((rowHeight - DAY_NUMBER_HEIGHT - barsHeight - CELL_PADDING) / MONTH_ITEM_HEIGHT);

          return (
            <Box
              key={toIsoDay(week.days[0])}
              sx={{
                position: "relative",
                display: "grid",
                gridTemplateColumns: `repeat(7, minmax(${COLUMN_MIN_WIDTH}px, 1fr))`,
                height: rowHeight,
                borderBottom: weekIndex < weeks.length - 1 ? 1 : 0,
                borderColor: "divider",
              }}
            >
              {week.days.map((day, dayIndex) => {
                const iso = toIsoDay(day);
                const isToday = iso === todayIso;
                const outside = day.month() !== month;
                const closed = openDays !== null && !openDays.has(day.day());
                const items = week.perDay[dayIndex];
                const overflow = items.length > capacity;
                const shown = overflow ? items.slice(0, Math.max(capacity - 1, 0)) : items;
                const hidden = items.length - shown.length;

                return (
                  <Box
                    key={iso}
                    sx={(theme) => ({
                      position: "relative",
                      minWidth: 0,
                      px: 0.75,
                      borderRight: dayIndex < 6 ? `1px solid ${theme.palette.divider}` : 0,
                      backgroundColor: outside ? alpha(theme.palette.text.primary, 0.025) : "transparent",
                      backgroundImage: closed
                        ? `repeating-linear-gradient(135deg, transparent 0 7px, ${alpha(theme.palette.text.primary, 0.05)} 7px 8px)`
                        : "none",
                    })}
                  >
                    <Stack direction="row" sx={{ height: DAY_NUMBER_HEIGHT, alignItems: "center" }}>
                      <ButtonBase
                        onClick={() => onOpenDay(iso)}
                        aria-label={`Ver el ${day.locale("es").format("dddd D [de] MMMM")}`}
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: "12px",
                          bgcolor: isToday ? "primary.main" : "transparent",
                          color: isToday ? "primary.contrastText" : outside ? "text.disabled" : "text.primary",
                          "&:hover": { bgcolor: isToday ? "primary.main" : "action.hover" },
                          "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "primary.main" },
                        }}
                      >
                        <Typography variant="metaText" sx={{ fontWeight: isToday ? 700 : 600, color: "inherit" }}>
                          {day.date()}
                        </Typography>
                      </ButtonBase>
                    </Stack>

                    <Stack spacing="2px" sx={{ pt: `${barsHeight}px` }}>
                      {shown.map((reservation) => (
                        <CalendarMonthItem
                          key={reservation.id}
                          reservation={reservation}
                          timeZone={timeZone}
                          onSelect={onSelect}
                        />
                      ))}
                      {hidden > 0 && (
                        <Button
                          variant="text"
                          size="small"
                          onClick={() => onOpenDay(iso)}
                          sx={{ justifyContent: "flex-start", minHeight: 0, height: MONTH_ITEM_HEIGHT - 2, px: 0.75, py: 0 }}
                        >
                          +{hidden} más
                        </Button>
                      )}
                    </Stack>
                  </Box>
                );
              })}

              <Box sx={{ position: "absolute", top: DAY_NUMBER_HEIGHT, left: 0, right: 0, height: barsHeight }}>
                {week.allDay.items.map((item) => {
                  const leftGap = item.continuesBefore ? 0 : 3;
                  const rightGap = item.continuesAfter ? 0 : 3;
                  return (
                    <CalendarAllDayBar
                      key={item.reservation.id}
                      item={item}
                      timeZone={timeZone}
                      onSelect={onSelect}
                      geometry={{
                        top: item.row * BAR_ROW_HEIGHT,
                        height: BAR_ROW_HEIGHT - 4,
                        left: `calc(${(item.startIndex * 100) / 7}% + ${leftGap}px)`,
                        width: `calc(${((item.endIndex - item.startIndex + 1) * 100) / 7}% - ${leftGap + rightGap}px)`,
                      }}
                    />
                  );
                })}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
