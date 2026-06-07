import { Chip, alpha } from "@mui/material";
import { BRAND } from "../theme";

type StatusVariant = string;

interface BadgeConfig {
  bg: string;
  color: string;
}

function getConfig(label: string): BadgeConfig {
  switch (label) {
    case "Confirmado":
    case "Activo":
    case "Aprobado":
    case "Sí":
      return { bg: alpha("#16A34A", 0.12), color: "#16A34A" };

    case "Pendiente":
    case "Invitación pendiente":
      return { bg: alpha("#D97706", 0.12), color: "#D97706" };

    case "Cancelado":
    case "Rechazado":
    case "Inactivo":
    case "No":
      return { bg: alpha("#E53E3E", 0.12), color: "#E53E3E" };

    case "Espacio":
      return { bg: alpha(BRAND.primaryDark, 0.12), color: BRAND.primaryDark };

    case "Recurso":
      return { bg: alpha(BRAND.cta, 0.12), color: BRAND.cta };

    case "Empleado":
      return { bg: alpha("#475569", 0.1), color: "#475569" };

    case "Administrador":
      return { bg: alpha(BRAND.secondary, 0.12), color: BRAND.secondary };

    case "EmpleadoExterno":
      return { bg: alpha("#92400E", 0.1), color: "#92400E" };

    default:
      return { bg: alpha("#64748B", 0.1), color: "#64748B" };
  }
}

export default function StatusBadge({ label }: { label: StatusVariant }) {
  const { bg, color } = getConfig(label);

  return (
    <Chip
      label={label}
      size="small"
      sx={{
        bgcolor: bg,
        color,
        fontWeight: 600,
        fontSize: "0.7rem",
        height: 22,
        borderRadius: "5px",
        letterSpacing: "0.02em",
        border: `1px solid ${alpha(color, 0.2)}`,
        "& .MuiChip-label": { px: "8px" },
      }}
    />
  );
}
