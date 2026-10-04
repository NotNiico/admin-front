import { useState } from "react";
import {
  Button,
  IconButton,
  Popover,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import type { Dayjs } from "dayjs";
import {
  VIEWS,
  isInRange,
  periodTitle,
  rangeLabel,
  shiftAnchor,
  toIsoDay,
  today,
  type CalendarView,
} from "../utils/calendar";

const STEP_LABEL: Record<CalendarView, [string, string]> = {
  dia: ["Día anterior", "Día siguiente"],
  semana: ["Semana anterior", "Semana siguiente"],
  mes: ["Mes anterior", "Mes siguiente"],
};

interface CalendarToolbarProps {
  view: CalendarView;
  anchor: Dayjs;
  onViewChange: (view: CalendarView) => void;
  onDateChange: (isoDay: string) => void;
}

export default function CalendarToolbar({ view, anchor, onViewChange, onDateChange }: CalendarToolbarProps) {
  const [pickerAnchor, setPickerAnchor] = useState<HTMLElement | null>(null);
  const [previous, next] = STEP_LABEL[view];
  const showingToday = isInRange(today(), view, anchor);

  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={1.5}
      sx={{ justifyContent: "space-between", alignItems: { xs: "flex-start", md: "center" } }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <Typography variant="h3" component="h2" sx={{ minWidth: { md: 220 } }}>
          {periodTitle(view, anchor)}
        </Typography>
        <Tooltip title={previous}>
          <IconButton size="small" variant="soft" aria-label={previous} onClick={() => onDateChange(toIsoDay(shiftAnchor(view, anchor, -1)))}>
            <ChevronLeftRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title={next}>
          <IconButton size="small" variant="soft" aria-label={next} onClick={() => onDateChange(toIsoDay(shiftAnchor(view, anchor, 1)))}>
            <ChevronRightRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Button variant="outlined" disabled={showingToday} onClick={() => onDateChange(toIsoDay(today()))}>
          Hoy
        </Button>
      </Stack>

      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", flexWrap: "wrap" }} useFlexGap>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={view}
          onChange={(_, value: CalendarView | null) => value && onViewChange(value)}
          aria-label="Vista del calendario"
        >
          {VIEWS.map(({ value, label }) => (
            <ToggleButton key={value} value={value}>
              {label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <Button
          variant="outlined"
          startIcon={<CalendarMonthRoundedIcon />}
          onClick={(e) => setPickerAnchor(e.currentTarget)}
          aria-haspopup="dialog"
        >
          {rangeLabel(view, anchor)}
        </Button>
        <Popover
          open={pickerAnchor !== null}
          anchorEl={pickerAnchor}
          onClose={() => setPickerAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <DateCalendar
            value={anchor}
            onChange={(value: Dayjs | null) => {
              if (!value) return;
              onDateChange(toIsoDay(value));
              setPickerAnchor(null);
            }}
          />
        </Popover>
      </Stack>
    </Stack>
  );
}
