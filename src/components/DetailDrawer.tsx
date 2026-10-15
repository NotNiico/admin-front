import {
  Box,
  Divider,
  Drawer,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import type { ReactNode } from "react";
import StatusBadge from "./Badge";
import DetailSections, { type DetailSection } from "./DetailSections";

export type { DetailRow, DetailSection } from "./DetailSections";

interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** Status chip next to the title */
  statusLabel?: string;
  /** Featured content above the data rows: images, gallery, description. */
  media?: ReactNode;
  sections?: DetailSection[];
  /** Free-form content below the sections. */
  children?: ReactNode;
  /** Footer buttons, pinned to the bottom. */
  actions?: ReactNode;
  width?: number;
}

export default function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  statusLabel,
  media,
  sections = [],
  children,
  actions,
  width = 440,
}: DetailDrawerProps) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: "100%", sm: width },
            display: "flex",
            flexDirection: "column",
          },
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 2,
          px: 3,
          py: 2.5,
          flexShrink: 0,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box
            sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}
          >
            <Typography variant="h5" component="h2">
              {title}
            </Typography>
            {statusLabel && <StatusBadge label={statusLabel} />}
          </Box>
          {subtitle && (
            <Typography variant="metaText" sx={{ mt: 0.5, display: "block" }}>
              {subtitle}
            </Typography>
          )}
        </Box>

        <Tooltip title="Cerrar">
          <IconButton
            onClick={onClose}
            size="small"
            variant="soft"
            aria-label="Cerrar panel de detalle"
            sx={{ flexShrink: 0 }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Divider />

      <Box sx={{ flex: 1, overflowY: "auto", px: 3, py: 2.5 }}>
        {media && <Box sx={{ mb: 3 }}>{media}</Box>}

        <DetailSections sections={sections} />

        {children}
      </Box>

      {actions && (
        <>
          <Divider />
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 1,
              px: 3,
              py: 2,
              flexShrink: 0,
            }}
          >
            {actions}
          </Box>
        </>
      )}
    </Drawer>
  );
}
