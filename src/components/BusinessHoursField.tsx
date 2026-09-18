import { Box, Button, Stack, Switch, Typography } from "@mui/material";
import { TimeField } from "@mui/x-date-pickers/TimeField";
import dayjs, { type Dayjs } from "dayjs";
import type { BusinessHoursDto } from "../services/spaceEndpoints";
import { DAY_NAMES, isValidRange, sortByWeekOrder, summarize } from "../utils/businessHours";

const toDayjs = (time: string): Dayjs | null =>
  time ? dayjs(`2000-01-01T${time}`) : null;

const toTimeString = (value: Dayjs | null): string =>
  value && value.isValid() ? value.format("HH:mm") : "";

function DayRow({
  day,
  onChange,
}: {
  day: BusinessHoursDto;
  onChange: (next: BusinessHoursDto) => void;
}) {
  const invalid = day.isOpen && !isValidRange(day);

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center", py: 0.5 }}>
      <Switch
        size="small"
        checked={day.isOpen}
        onChange={(e) => onChange({ ...day, isOpen: e.target.checked })}
        slotProps={{ input: { "aria-label": DAY_NAMES[day.dayOfWeek] } }}
      />
      <Typography variant="body2" sx={{ width: 84, flexShrink: 0 }}>
        {DAY_NAMES[day.dayOfWeek]}
      </Typography>

      {day.isOpen ? (
        <>
          <TimeField
            size="small"
            format="HH:mm"
            value={toDayjs(day.openTime)}
            onChange={(v) => onChange({ ...day, openTime: toTimeString(v) })}
            slotProps={{ textField: { error: invalid, sx: { width: 92 } } }}
          />
          <Typography variant="body2" color="text.disabled">
            a
          </Typography>
          <TimeField
            size="small"
            format="HH:mm"
            value={toDayjs(day.closeTime)}
            onChange={(v) => onChange({ ...day, closeTime: toTimeString(v) })}
            slotProps={{ textField: { error: invalid, sx: { width: 92 } } }}
          />
        </>
      ) : (
        <Typography variant="body2" color="text.disabled">
          Cerrado
        </Typography>
      )}
    </Stack>
  );
}

export default function BusinessHoursField({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  const hours = sortByWeekOrder(JSON.parse(value) as BusinessHoursDto[]);

  const update = (next: BusinessHoursDto) =>
    onChange(
      JSON.stringify(
        hours.map((d) => (d.dayOfWeek === next.dayOfWeek ? next : d)),
      ),
    );

  const first = hours.find((d) => d.isOpen && isValidRange(d));

  const applyToAll = () => {
    if (!first) return;
    onChange(
      JSON.stringify(
        hours.map((d) =>
          d.isOpen ? { ...d, openTime: first.openTime, closeTime: first.closeTime } : d,
        ),
      ),
    );
  };

  const mixed = hours.some(
    (d) => d.isOpen && first && (d.openTime !== first.openTime || d.closeTime !== first.closeTime),
  );

  return (
    <Box>
      <Stack>
        {hours.map((day) => (
          <DayRow key={day.dayOfWeek} day={day} onChange={update} />
        ))}
      </Stack>

      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", justifyContent: "space-between", mt: 1 }}
      >
        <Typography variant="metaText">{summarize(hours)}</Typography>
        {mixed && (
          <Button size="small" variant="text" onClick={applyToAll}>
            Igualar todos a {first?.openTime}–{first?.closeTime}
          </Button>
        )}
      </Stack>
    </Box>
  );
}
