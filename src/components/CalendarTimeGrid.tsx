import type { ReactNode } from "react";
import type { CalendarReservation } from "../services/dashboardEndpoints";
import { Box, Typography, alpha } from "@mui/material";
import {
  ALL_DAY_PADDING,
  ALL_DAY_ROW_HEIGHT,
  type MinuteRange,
  type PlacedReservation,
} from "../utils/calendarLayout";
import CalendarEventCard from "./CalendarEventCard";
import NowBadge from "./NowBadge";

const HOUR_HEIGHT = 60;
const GUTTER_WIDTH = 64;
const HEADER_HEIGHT = 56;
const MIN_CARD_HEIGHT = 22;

export interface TimeGridColumn {
  key: string;
  header: ReactNode;
  highlight: boolean;
  placed: PlacedReservation[];
  shaded: MinuteRange[];
  strongNow: boolean;
}

interface CalendarTimeGridProps {
  columns: TimeGridColumn[];
  columnMinWidth: number;
  startHour: number;
  endHour: number;
  timeZone: string;
  showType: boolean;
  now: { minutes: number; clock: string } | null;
  allDayRows: number;
  allDayLayer?: ReactNode;
  isEmpty: boolean;
  onSelect: (reservation: CalendarReservation) => void;
}

const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

const labelShift = (index: number, count: number) => {
  if (index === 0) return "translateY(2px)";
  if (index === count - 1) return "translateY(calc(-100% - 2px))";
  return "translateY(-50%)";
};

export default function CalendarTimeGrid({
  columns,
  columnMinWidth,
  startHour,
  endHour,
  timeZone,
  showType,
  now,
  allDayRows,
  allDayLayer,
  isEmpty,
  onSelect,
}: CalendarTimeGridProps) {
  const hours = endHour - startHour;
  const bodyHeight = hours * HOUR_HEIGHT;
  const hourMarks = Array.from({ length: hours + 1 }, (_, i) => startHour + i);
  const windowStart = startHour * 60;
  const windowEnd = endHour * 60;
  const offset = (minutes: number) => ((minutes - windowStart) / 60) * HOUR_HEIGHT;
  const showNow = now !== null && now.minutes >= windowStart && now.minutes <= windowEnd;

  const hasAllDay = allDayRows > 0;
  const allDayHeight = allDayRows * ALL_DAY_ROW_HEIGHT + ALL_DAY_PADDING * 2;
  const bodyRow = hasAllDay ? 3 : 2;
  const lastColumn = columns.length - 1;

  return (
    <Box sx={{ overflowX: "auto" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: `${GUTTER_WIDTH}px repeat(${columns.length}, minmax(${columnMinWidth}px, 1fr))`,
          gridTemplateRows: hasAllDay
            ? `${HEADER_HEIGHT}px ${allDayHeight}px ${bodyHeight}px`
            : `${HEADER_HEIGHT}px ${bodyHeight}px`,
          minWidth: GUTTER_WIDTH + columns.length * columnMinWidth,
        }}
      >
        <Box sx={{ gridRow: 1, gridColumn: 1, borderRight: 1, borderBottom: 1, borderColor: "divider" }} />

        {columns.map((column, index) => (
          <Box
            key={`head-${column.key}`}
            sx={{
              gridRow: 1,
              gridColumn: index + 2,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              px: 1,
              minWidth: 0,
              borderBottom: 1,
              borderRight: index < lastColumn ? 1 : 0,
              borderColor: "divider",
              bgcolor: column.highlight ? "action.hover" : "transparent",
            }}
          >
            {column.header}
          </Box>
        ))}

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
            {columns.map((column, index) => (
              <Box
                key={`all-day-${column.key}`}
                sx={{
                  gridRow: 2,
                  gridColumn: index + 2,
                  borderBottom: 1,
                  borderRight: index < lastColumn ? 1 : 0,
                  borderColor: "divider",
                }}
              />
            ))}
            <Box sx={{ gridRow: 2, gridColumn: "2 / -1", position: "relative" }}>{allDayLayer}</Box>
          </>
        )}

        <Box sx={{ gridRow: bodyRow, gridColumn: 1, position: "relative", borderRight: 1, borderColor: "divider" }}>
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
            <Box sx={{ position: "absolute", top: offset(now.minutes), right: 4, transform: "translateY(-50%)", zIndex: 3 }}>
              <NowBadge clock={now.clock} />
            </Box>
          )}
        </Box>

        {columns.map((column, index) => (
          <Box
            key={`body-${column.key}`}
            sx={(theme) => ({
              gridRow: bodyRow,
              gridColumn: index + 2,
              position: "relative",
              borderRight: index < lastColumn ? `1px solid ${theme.palette.divider}` : 0,
            })}
          >
            {column.shaded.map((range) => {
              const from = Math.max(range.fromMin, windowStart);
              const to = Math.min(range.toMin, windowEnd);
              if (to <= from) return null;
              return (
                <Box
                  key={`${range.fromMin}-${range.toMin}`}
                  sx={(theme) => ({
                    position: "absolute",
                    top: offset(from),
                    height: `${offset(to) - offset(from)}px`,
                    left: 0,
                    right: 0,
                    backgroundImage: `repeating-linear-gradient(135deg, transparent 0 7px, ${alpha(theme.palette.text.primary, 0.05)} 7px 8px)`,
                  })}
                />
              );
            })}

            {hourMarks.slice(1, -1).map((hour) => (
              <Box
                key={hour}
                sx={{ position: "absolute", top: offset(hour * 60), left: 0, right: 0, borderTop: 1, borderColor: "divider" }}
              />
            ))}

            {column.placed.map((item) => {
              const height = Math.max(((item.endMin - item.startMin) / 60) * HOUR_HEIGHT - 2, MIN_CARD_HEIGHT);
              return (
                <CalendarEventCard
                  key={item.reservation.id}
                  reservation={item.reservation}
                  timeZone={timeZone}
                  height={height}
                  showType={showType}
                  onSelect={onSelect}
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
                  top: offset(now.minutes),
                  left: 0,
                  right: 0,
                  height: "2px",
                  transform: "translateY(-50%)",
                  background: column.strongNow ? theme.palette.brand.gradient : alpha(theme.palette.primary.main, 0.35),
                  pointerEvents: "none",
                  zIndex: 2,
                })}
              />
            )}
          </Box>
        ))}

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
