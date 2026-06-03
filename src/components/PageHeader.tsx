import { Box, Typography, Button, Divider, IconButton, Tooltip } from "@mui/material";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import type { ReactNode } from "react";
import { useThemeMode } from "../theme/ThemeContext";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: { label: string; onClick: () => void };
  children?: ReactNode;
}

export default function PageHeader({
  title,
  subtitle,
  action,
  children,
}: PageHeaderProps) {
  const { mode, toggle } = useThemeMode();

  return (
    <>
      <Box
        sx={{
          minHeight: 64,
          bgcolor: "background.paper",
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          gap: { xs: 1.5, sm: 0 },
          px: { xs: 2, sm: 3.5 },
          py: { xs: 1.5, sm: 0 },
        }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{ color: "text.primary", fontWeight: 700 }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", mt: 0.25, display: "block" }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}
        >
          {action && (
            <Button
              variant="contained"
              color="primary"
              onClick={action.onClick}
              size="small"
            >
              {action.label}
            </Button>
          )}
          <Tooltip title={mode === "light" ? "Modo oscuro" : "Modo claro"}>
            <IconButton
              onClick={toggle}
              size="small"
              sx={{
                display: { xs: "none", md: "flex" },
                color: "text.secondary",
                bgcolor: "action.hover",
                borderRadius: 2,
              }}
            >
              {mode === "light"
                ? <DarkModeRoundedIcon fontSize="small" />
                : <LightModeRoundedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
          {children}
        </Box>
      </Box>
      <Divider />
    </>
  );
}
