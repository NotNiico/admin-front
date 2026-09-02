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

export interface DetailRow {
  label: string;
  value: ReactNode;
}

export interface DetailSection {
  title?: string;
  rows: DetailRow[];
}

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

const isEmpty = (value: ReactNode) =>
  value === null || value === undefined || value === "";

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

        {sections.map((section, index) => (
          <Box key={section.title ?? index} sx={{ mb: 3, "&:last-of-type": { mb: 0 } }}>
            {section.title && (
              <Typography
                variant="sectionLabel"
                sx={{ display: "block", mb: 1.5 }}
              >
                {section.title}
              </Typography>
            )}

            <Box
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                px: 2,
              }}
            >
              {section.rows.map((row, rowIndex) => (
                <Box
                  key={row.label}
                  sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 2,
                    py: 1.5,
                    borderBottom:
                      rowIndex === section.rows.length - 1 ? "none" : "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ flexShrink: 0 }}
                  >
                    {row.label}
                  </Typography>
                  <Typography
                    variant="body2"
                    component="div"
                    sx={{
                      fontWeight: 500,
                      textAlign: "right",
                      minWidth: 0,
                      wordBreak: "break-word",
                    }}
                  >
                    {isEmpty(row.value) ? (
                      <Typography variant="body2" color="text.disabled">
                        —
                      </Typography>
                    ) : (
                      row.value
                    )}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        ))}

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
