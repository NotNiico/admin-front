import { Button, IconButton, InputAdornment, Paper, Stack, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import type { ReactNode } from "react";

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
  /** Selects and any other controls, laid out after the search box. */
  children?: ReactNode;
  onReload?: () => void;
  reloading?: boolean;
  action?: { label: string; onClick: () => void };
}

export default function FilterBar({
  search,
  onSearchChange,
  placeholder = "Buscar...",
  children,
  onReload,
  reloading,
  action,
}: FilterBarProps) {
  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ alignItems: { sm: "center" } }}
      >
        <TextField
          size="small"
          placeholder={placeholder}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          sx={{ flex: 1, minWidth: 180 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 16, color: "text.disabled" }} />
                </InputAdornment>
              ),
              endAdornment: search !== "" && (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    edge="end"
                    aria-label="Limpiar búsqueda"
                    onClick={() => onSearchChange("")}
                    sx={{
                      color: "text.disabled",
                      "&:hover": { color: "text.secondary" },
                    }}
                  >
                    <CloseRoundedIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        {children}

        {(onReload || action) && (
          <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
            {onReload && (
              <Button
                variant="outlined"
                onClick={onReload}
                loading={reloading}
                startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />}
              >
                Recargar
              </Button>
            )}
            {action && (
              <Button variant="contained" onClick={action.onClick}>
                {action.label}
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
