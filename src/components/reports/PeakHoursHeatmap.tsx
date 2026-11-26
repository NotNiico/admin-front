import { Box, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import type { PeakHourDto } from "../../services/reportEndpoints";
import { WEEK_DAYS, formatHours, hourRange, hourSlot } from "../../utils/reports";
import ReportSection from "./ReportSection";

const DAY_COLUMN = 44;
const CELL_MIN = 28;
const CELL_HEIGHT = 28;
const MIN_INTENSITY = 0.12;

export default function PeakHoursHeatmap({ cells }: { cells: PeakHourDto[] }) {
  const hours = hourRange(cells);
  const peak = Math.max(0, ...cells.map((c) => c.hours));
  const byKey = new Map(cells.map((c) => [`${c.dayOfWeek}-${c.hour}`, c.hours]));
  const days = WEEK_DAYS.filter((d) => d.dayOfWeek >= 1 && d.dayOfWeek <= 5 || cells.some((c) => c.dayOfWeek === d.dayOfWeek));

  return (
    <ReportSection title="Horarios pico" help="Horas reservadas de espacios por día de la semana y franja horaria.">
      {peak === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          No hay reservas confirmadas de espacios en el período.
        </Typography>
      ) : (
        <Box sx={{ mt: 2, overflowX: "auto" }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: `${DAY_COLUMN}px repeat(${hours.length}, minmax(${CELL_MIN}px, 1fr))`,
              gap: "4px",
              minWidth: DAY_COLUMN + hours.length * (CELL_MIN + 4),
            }}
          >
            <span />
            {hours.map((hour) => (
              <Typography key={hour} variant="metaText" color="text.secondary" sx={{ textAlign: "center" }}>
                {hour}
              </Typography>
            ))}
            {days.map((day) => (
              <Box key={day.dayOfWeek} sx={{ display: "contents" }}>
                <Typography variant="metaText" color="text.secondary" sx={{ lineHeight: `${CELL_HEIGHT}px` }}>
                  {day.label}
                </Typography>
                {hours.map((hour) => {
                  const value = byKey.get(`${day.dayOfWeek}-${hour}`) ?? 0;
                  return (
                    <Tooltip
                      key={hour}
                      title={`${day.name}, ${hourSlot(hour)} · ${value > 0 ? `${formatHours(value)} reservadas` : "sin reservas"}`}
                      arrow
                    >
                      <Box
                        sx={(theme) => ({
                          height: CELL_HEIGHT,
                          borderRadius: "6px",
                          bgcolor:
                            value > 0
                              ? alpha(theme.palette.primary.main, MIN_INTENSITY + (1 - MIN_INTENSITY) * (value / peak))
                              : "action.hover",
                        })}
                      />
                    </Tooltip>
                  );
                })}
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </ReportSection>
  );
}
