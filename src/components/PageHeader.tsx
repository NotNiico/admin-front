import { Box, Typography, Button, Divider, IconButton, Tooltip } from "@mui/material";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import type { ReactNode } from "react";
import { useThemeMode } from "../theme/themeMode";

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
          minHeight: 80,
          bgcolor: "background.paper",
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          gap: { xs: 1.5, sm: 2 },
          px: { xs: 2, sm: 4 },
          py: { xs: 2, sm: 1.5 },
        }}
      >
        <Box>
          <Typography variant="pageTitle">{title}</Typography>
          {subtitle && (
            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}
        >
          {action && (
            <Button variant="contained" onClick={action.onClick}>
              {action.label}
            </Button>
          )}
          {children}
          <Tooltip title={mode === "light" ? "Modo oscuro" : "Modo claro"}>
            <IconButton
              onClick={toggle}
              size="small"
              variant="soft"
              sx={{ display: { xs: "none", md: "flex" } }}
            >
              {mode === "light"
                ? <DarkModeRoundedIcon fontSize="small" />
                : <LightModeRoundedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      <Divider />
    </>
  );
}
