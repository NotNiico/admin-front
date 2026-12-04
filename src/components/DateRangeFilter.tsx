import { useState } from "react";
import { Button, Divider, Popover, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { PickerDay, type PickerDayProps } from "@mui/x-date-pickers/PickerDay";
import dayjs, { type Dayjs } from "dayjs";
import {
  DAY_FORMAT,
  MAX_RANGE_DAYS,
  RANGE_PRESETS,
  rangeLabel,
  sameRange,
  type DayRange,
  type RangePreset,
} from "../utils/earnings";

interface RangeDayProps extends PickerDayProps {
  rangeStart?: Dayjs | null;
  rangeEnd?: Dayjs | null;
}

function RangeDay({ rangeStart, rangeEnd, day, outsideCurrentMonth, ...other }: RangeDayProps) {
  const current = day as Dayjs;
  const isEdge =
    (rangeStart != null && current.isSame(rangeStart, "day")) ||
    (rangeEnd != null && current.isSame(rangeEnd, "day"));
  const isInside =
    rangeStart != null &&
    rangeEnd != null &&
    current.isAfter(rangeStart, "day") &&
    current.isBefore(rangeEnd, "day");

  return (
    <PickerDay
      {...other}
      day={day}
      outsideCurrentMonth={outsideCurrentMonth}
      selected={!outsideCurrentMonth && isEdge}
      sx={
        isInside && !outsideCurrentMonth
          ? (theme) => ({
              borderRadius: 0,
              backgroundColor: alpha(theme.palette.primary.main, 0.14),
              "&:hover, &:focus": { backgroundColor: alpha(theme.palette.primary.main, 0.24) },
            })
          : undefined
      }
    />
  );
}

interface DateRangeFilterProps {
  value: DayRange | null;
  onChange: (range: DayRange) => void;
  timeZone: string;
  emptyLabel?: string;
  allowFuture?: boolean;
  onClear?: () => void;
  presets?: RangePreset[];
}

export default function DateRangeFilter({
  value,
  onChange,
  timeZone,
  emptyLabel = "Fechas",
  allowFuture = false,
  onClear,
  presets = RANGE_PRESETS,
}: DateRangeFilterProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [pendingStart, setPendingStart] = useState<Dayjs | null>(null);

  const close = () => {
    setAnchor(null);
    setPendingStart(null);
  };

  const apply = (range: DayRange) => {
    onChange(range);
    close();
  };

  const pick = (day: Dayjs | null) => {
    if (!day) return;
    if (!pendingStart || day.isBefore(pendingStart, "day")) {
      setPendingStart(day);
      return;
    }
    apply({ start: pendingStart.format(DAY_FORMAT), end: day.format(DAY_FORMAT) });
  };

  const shownStart = pendingStart ?? (value ? dayjs(value.start) : null);
  const shownEnd = pendingStart || !value ? null : dayjs(value.end);
  const maxDate = pendingStart ? pendingStart.add(MAX_RANGE_DAYS - 1, "day") : undefined;

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<CalendarMonthRoundedIcon />}
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="dialog"
        sx={{ whiteSpace: "nowrap" }}
      >
        {value ? rangeLabel(value) : emptyLabel}
      </Button>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        <Stack direction={{ xs: "column", sm: "row" }}>
          <Stack sx={{ p: 1.5, minWidth: 160 }} spacing={0.5}>
            {onClear && (
              <Button
                variant={value || pendingStart ? "text" : "soft"}
                onClick={() => {
                  onClear();
                  close();
                }}
                sx={{ justifyContent: "flex-start" }}
              >
                Todas las fechas
              </Button>
            )}
            {presets.map((preset) => {
              const range = preset.range(timeZone);
              return (
                <Button
                  key={preset.label}
                  variant={value && sameRange(range, value) && !pendingStart ? "soft" : "text"}
                  onClick={() => apply(range)}
                  sx={{ justifyContent: "flex-start" }}
                >
                  {preset.label}
                </Button>
              );
            })}
          </Stack>
          <Divider orientation="vertical" flexItem />
          <Stack sx={{ pt: 1.5 }}>
            <Typography variant="metaText" color="text.secondary" sx={{ px: 3 }}>
              {pendingStart
                ? `Desde el ${pendingStart.format("D/M")}. Elegí el día de fin.`
                : "Elegí el día de inicio."}
            </Typography>
            <DateCalendar
              value={null}
              referenceDate={shownEnd ?? shownStart ?? dayjs()}
              onChange={pick}
              views={["day"]}
              disableFuture={!allowFuture}
              maxDate={maxDate}
              slots={{ day: RangeDay }}
              slotProps={{
                day: { rangeStart: shownStart, rangeEnd: shownEnd } as Partial<RangeDayProps>,
              }}
            />
          </Stack>
        </Stack>
      </Popover>
    </>
  );
}
