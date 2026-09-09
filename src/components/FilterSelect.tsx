import { Box, FormControl, MenuItem, Select } from "@mui/material";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  allValue?: string;
  allLabel?: string;
  minWidth?: number;
}

export default function FilterSelect({
  label,
  value,
  onChange,
  options,
  allValue = "",
  allLabel = "Todos",
  minWidth = 140,
}: FilterSelectProps) {
  return (
    <FormControl size="small" sx={{ minWidth }}>
      <Select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        displayEmpty
        renderValue={(selected) =>
          selected === allValue ? (
            <Box component="span" sx={{ color: "text.secondary" }}>
              {label}
            </Box>
          ) : (
            options.find((option) => option.value === selected)?.label ?? selected
          )
        }
      >
        <MenuItem value={allValue}>{allLabel}</MenuItem>
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
