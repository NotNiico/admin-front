import { Box, Chip } from "@mui/material";
import type { ChipProps } from "@mui/material";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";

const STATUS_COLORS: Record<string, ChipProps["color"]> = {
  Confirmado: "success",
  Activo: "success",
  Aprobado: "success",
  Publicado: "success",
  Cobro: "success",
  Pagado: "success",
  Pagada: "success",
  Activa: "success",
  Cortesía: "success",

  Pendiente: "warning",
  "Invitación pendiente": "warning",
  "Sin tarifa": "warning",
  Prueba: "warning",
  "En mora": "warning",

  Cancelado: "error",
  Rechazado: "error",
  Inactivo: "error",
  Reembolso: "error",
  Reembolsado: "error",
  Suspendida: "error",

  Terminada: "default",
  Vencida: "default",
  "Coworking deshabilitado": "default",
  Liquidación: "default",
  Cancelada: "default",
  Anulada: "default",
};

const TAG_COLORS: Record<string, ChipProps["color"]> = {
  Administrador: "primary",
  EmpleadoExterno: "secondary",
  Coworking: "coworking",
  Empleado: "default",
  Espacio: "primary",
  Recurso: "default",
};

function BooleanMark({ yes }: { yes: boolean }) {
  const Icon = yes ? CheckRoundedIcon : RemoveRoundedIcon;

  return (
    <Box
      component="span"
      role="img"
      aria-label={yes ? "Sí" : "No"}
      sx={{
        display: "inline-flex",
        color: yes ? "text.primary" : "text.disabled",
      }}
    >
      <Icon sx={{ fontSize: 20 }} />
    </Box>
  );
}

function DottedLabel({ children }: { children: string }) {
  return (
    <Box
      component="span"
      sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
    >
      <Box
        component="span"
        sx={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          bgcolor: "currentColor",
          flexShrink: 0,
        }}
      />
      {children}
    </Box>
  );
}

export default function StatusBadge({ label }: { label: string }) {
  if (label === "Sí" || label === "No") {
    return <BooleanMark yes={label === "Sí"} />;
  }

  const statusColor = STATUS_COLORS[label];

  if (statusColor) {
    return (
      <Chip
        variant="status"
        color={statusColor}
        label={<DottedLabel>{label}</DottedLabel>}
      />
    );
  }

  return (
    <Chip variant="tag" color={TAG_COLORS[label] ?? "default"} label={label} />
  );
}
