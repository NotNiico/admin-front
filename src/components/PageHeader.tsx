import { Box, Typography, Button, Divider } from "@mui/material";
import type { ReactNode } from "react";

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
          {children}
        </Box>
      </Box>
      <Divider />
    </>
  );
}
