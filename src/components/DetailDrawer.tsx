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
  /** Chip de estado junto al título (usa los colores de StatusBadge). */
  statusLabel?: string;
  /** Contenido destacado arriba de los datos: imágenes, galería, descripción. */
  media?: ReactNode;
  sections?: DetailSection[];
  /** Contenido libre debajo de las secciones. */
  children?: ReactNode;
  /** Botones del pie (se fijan abajo). */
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
            bgcolor: "background.paper",
            backgroundImage: "none",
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
            <Typography
              component="h2"
              sx={{ fontSize: 17, fontWeight: 700, color: "text.primary" }}
            >
              {title}
            </Typography>
            {statusLabel && <StatusBadge label={statusLabel} />}
          </Box>
          {subtitle && (
            <Typography
              sx={{ fontSize: 12.5, color: "text.secondary", mt: 0.5 }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        <Tooltip title="Cerrar">
          <IconButton
            onClick={onClose}
            size="small"
            aria-label="Cerrar panel de detalle"
            sx={{
              color: "text.secondary",
              bgcolor: "action.hover",
              borderRadius: 2,
              flexShrink: 0,
              transition: "background-color 200ms ease",
            }}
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
                sx={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "text.secondary",
                  mb: 1.5,
                }}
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
                    sx={{ fontSize: 13, color: "text.secondary", flexShrink: 0 }}
                  >
                    {row.label}
                  </Typography>
                  <Box
                    sx={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: "text.primary",
                      textAlign: "right",
                      minWidth: 0,
                      wordBreak: "break-word",
                    }}
                  >
                    {isEmpty(row.value) ? (
                      <Typography sx={{ fontSize: 13, color: "text.disabled" }}>
                        —
                      </Typography>
                    ) : (
                      row.value
                    )}
                  </Box>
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
