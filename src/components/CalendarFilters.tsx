import { useEffect, useState } from "react";
import {
  Autocomplete,
  Button,
  IconButton,
  InputAdornment,
  Popover,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import FilterListRoundedIcon from "@mui/icons-material/FilterListRounded";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import type { CalendarStatusFilter } from "../utils/calendar";
import type { BookableTarget } from "../utils/calendarLayout";
import { activeFilterCount, targetFilterKey, type CalendarFilters as Filters } from "../utils/calendarFilters";

const SEARCH_DELAY_MS = 300;

const STATUS_OPTIONS: { value: CalendarStatusFilter; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "confirmadas", label: "Confirmadas" },
  { value: "pendientes", label: "Esperando decisión" },
];

interface TargetOption {
  key: string;
  name: string;
  group: string;
}

interface CalendarFiltersProps {
  filters: Filters;
  targets: BookableTarget[];
  onSearchChange: (search: string) => void;
  onStatusChange: (status: CalendarStatusFilter) => void;
  onTargetChange: (target: string) => void;
  onClear: () => void;
}

export default function CalendarFilters({
  filters,
  targets,
  onSearchChange,
  onStatusChange,
  onTargetChange,
  onClear,
}: CalendarFiltersProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const count = activeFilterCount(filters);

  const [text, setText] = useState(filters.search);
  const [syncedSearch, setSyncedSearch] = useState(filters.search);
  const settled = useDebouncedValue(text, SEARCH_DELAY_MS);

  if (filters.search !== syncedSearch) {
    setSyncedSearch(filters.search);
    if (filters.search !== settled) setText(filters.search);
  }

  useEffect(() => {
    if (settled === text && settled !== filters.search) onSearchChange(settled);
  }, [settled, text, filters.search, onSearchChange]);

  const clearSearch = () => {
    setText("");
    onSearchChange("");
  };

  const options: TargetOption[] = targets
    .map((target) => ({
      key: targetFilterKey(target.type, target.id),
      name: target.name,
      group: target.type === "Space" ? "Espacios" : "Recursos",
    }))
    .sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name, "es"));
  const selectedTarget = options.find((option) => option.key === filters.target) ?? null;

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <TextField
        size="small"
        placeholder="Buscar persona o espacio..."
        value={text}
        onChange={(event) => setText(event.target.value)}
        sx={{ width: { xs: "100%", sm: 240 } }}
        slotProps={{
          htmlInput: { "aria-label": "Buscar en el calendario" },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 16, color: "text.disabled" }} />
              </InputAdornment>
            ),
            endAdornment: text !== "" && (
              <InputAdornment position="end">
                <IconButton size="small" edge="end" aria-label="Borrar búsqueda" onClick={clearSearch}>
                  <CloseRoundedIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />

      <Button
        variant="outlined"
        startIcon={<FilterListRoundedIcon />}
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-haspopup="dialog"
        sx={{ flexShrink: 0 }}
      >
        {count > 0 ? `Filtro · ${count}` : "Filtro"}
      </Button>

      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Stack spacing={2.5} sx={{ p: 2.5, width: 320 }}>
          <Stack spacing={1}>
            <Typography variant="sectionLabel">Estado</Typography>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={filters.status}
              onChange={(_, value: CalendarStatusFilter | null) => value && onStatusChange(value)}
              aria-label="Estado de la reserva"
            >
              {STATUS_OPTIONS.map((option) => (
                <ToggleButton key={option.value} value={option.value}>
                  {option.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Stack>

          <Stack spacing={1}>
            <Typography variant="sectionLabel">Espacio o recurso</Typography>
            <Autocomplete
              size="small"
              options={options}
              groupBy={(option) => option.group}
              getOptionLabel={(option) => option.name}
              isOptionEqualToValue={(option, value) => option.key === value.key}
              value={selectedTarget}
              onChange={(_, value) => onTargetChange(value?.key ?? "")}
              noOptionsText="Sin coincidencias"
              renderInput={(params) => <TextField {...params} placeholder="Todos" />}
            />
          </Stack>

          {count > 0 && (
            <Button variant="text" onClick={onClear} sx={{ alignSelf: "flex-start" }}>
              Quitar filtros
            </Button>
          )}
        </Stack>
      </Popover>
    </Stack>
  );
}
