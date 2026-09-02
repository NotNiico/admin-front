import { Chip } from "@mui/material";
import type { ChipProps } from "@mui/material";
const COLOR_BY_LABEL: Record<string, ChipProps["color"]> = {
  Confirmado: "success",
  Activo: "success",
  Aprobado: "success",
  Sí: "success",

  Pendiente: "warning",
  "Invitación pendiente": "warning",

  Cancelado: "error",
  Rechazado: "error",
  Inactivo: "error",
  No: "error",

  Espacio: "info",
  Administrador: "info",
  Recurso: "primary",

  Empleado: "default",
  EmpleadoExterno: "secondary",
};

export default function StatusBadge({ label }: { label: string }) {
  return (
    <Chip
      label={label}
      variant="soft"
      color={COLOR_BY_LABEL[label] ?? "default"}
    />
  );
}
