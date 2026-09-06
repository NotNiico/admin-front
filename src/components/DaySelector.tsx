import { Box, Button, IconButton, TextField, Tooltip } from "@mui/material";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { shiftIsoDate, todayIso } from "../utils/dates";

interface DaySelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function DaySelector({ value, onChange }: DaySelectorProps) {
  const isToday = value === todayIso();

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      {!isToday && (
        <Button onClick={() => onChange(todayIso())} sx={{ mr: 0.5 }}>
          Hoy
        </Button>
      )}

      <Tooltip title="Día anterior">
        <IconButton
          size="small"
          variant="soft"
          aria-label="Día anterior"
          onClick={() => onChange(shiftIsoDate(value, -1))}
        >
          <ChevronLeftRoundedIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <TextField
        type="date"
        size="small"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        slotProps={{ htmlInput: { "aria-label": "Fecha de la agenda" } }}
        sx={{ width: 160 }}
      />

      <Tooltip title="Día siguiente">
        <IconButton
          size="small"
          variant="soft"
          aria-label="Día siguiente"
          onClick={() => onChange(shiftIsoDate(value, 1))}
        >
          <ChevronRightRoundedIcon fontSize="small" />
        </IconButton>
      </Tooltip>

    </Box>
  );
}
