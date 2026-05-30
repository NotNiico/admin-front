import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  IconButton,
  alpha,
  useTheme,
} from "@mui/material";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import HourglassEmptyRoundedIcon from "@mui/icons-material/HourglassEmptyRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import PeopleRoundedIcon from "@mui/icons-material/PeopleRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import { useThemeMode } from "../theme/ThemeContext";
import { BRAND } from "../theme";

// Mocks
// TODO: reemplazar cuando los endpoints y lla db esten funcionando
const STAT_CARDS = [
  {
    label: "Reservas hoy",
    value: "24",
    sub: "Total del día",
    Icon: TrendingUpRoundedIcon,
    color: BRAND.primary,
    col: 1,
  },
  {
    label: "Confirmadas",
    value: "18",
    sub: "75% del total",
    Icon: CheckCircleRoundedIcon,
    color: "#16A34A",
    col: 1,
  },
  {
    label: "Pendientes",
    value: "4",
    sub: "Requieren acción",
    Icon: HourglassEmptyRoundedIcon,
    color: "#D97706",
    col: 1,
  },
  {
    label: "Canceladas",
    value: "2",
    sub: "Liberadas",
    Icon: CancelRoundedIcon,
    color: "#E53E3E",
    col: 1,
  },
  {
    label: "Sin decisión",
    value: "6",
    sub: "Esperando decisión",
    Icon: HelpOutlineRoundedIcon,
    color: BRAND.accent,
    col: 2,
  },
  {
    label: "Usuarios activos",
    value: "43",
    sub: "En la organización",
    Icon: PeopleRoundedIcon,
    color: BRAND.primaryDark,
    col: 2,
  },
];

const RESERVAS = [
  {
    tipo: "Espacio",
    recurso: "Sala de Reuniones A",
    usuario: "María García",
    horario: "09:00 – 10:00",
    estado: "Confirmado",
  },
  {
    tipo: "Recurso",
    recurso: "Proyector Sony",
    usuario: "Juan Rodríguez",
    horario: "10:30 – 12:00",
    estado: "Pendiente",
  },
  {
    tipo: "Espacio",
    recurso: "Auditorio Principal",
    usuario: "Ana Martínez",
    horario: "14:00 – 16:00",
    estado: "Confirmado",
  },
  {
    tipo: "Recurso",
    recurso: "Notebook Dell x2",
    usuario: "Carlos López",
    horario: "09:00 – 11:00",
    estado: "Confirmado",
  },
  {
    tipo: "Espacio",
    recurso: "Sala Coworking 1",
    usuario: "Luis Fernández",
    horario: "15:00 – 17:00",
    estado: "Pendiente",
  },
];

function StatCard({
  label,
  value,
  sub,
  Icon,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  Icon: typeof TrendingUpRoundedIcon;
  color: string;
}) {
  const theme = useTheme();

  return (
    <Paper
      elevation={1}
      sx={{
        p: 2.5,
        borderRadius: 2.5,
        cursor: "default",
        transition: "all 200ms ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: `0 8px 24px ${alpha(color, 0.18)}`,
          borderColor: alpha(color, 0.3),
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          mb: 1.5,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: "text.secondary",
            fontWeight: 500,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          {label}
        </Typography>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 1.5,
            bgcolor: alpha(color, theme.palette.mode === "light" ? 0.1 : 0.15),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon sx={{ fontSize: 18, color }} />
        </Box>
      </Box>
      <Typography
        sx={{
          fontSize: "2rem",
          fontWeight: 700,
          lineHeight: 1,
          mb: 0.5,
          color: "text.primary",
        }}
      >
        {value}
      </Typography>
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        {sub}
      </Typography>
    </Paper>
  );
}

export default function Dashboard() {
  const { mode, toggle } = useThemeMode();

  return (
    <AdminLayout>
      <PageHeader title="Dashboard" subtitle="Resumen del día · 05/11/2026">
        {/* Toggle dark mode — solo visible en desktop (mobile lo tiene en AppBar) */}
        <Tooltip title={mode === "light" ? "Modo oscuro" : "Modo claro"}>
          <IconButton
            onClick={toggle}
            size="small"
            sx={{
              display: { xs: "none", md: "flex" },
              color: "text.secondary",
              bgcolor: "action.hover",
              borderRadius: 1.5,
              "&:hover": { bgcolor: "action.selected" },
            }}
          >
            {mode === "light" ? (
              <DarkModeRoundedIcon fontSize="small" />
            ) : (
              <LightModeRoundedIcon fontSize="small" />
            )}
          </IconButton>
        </Tooltip>
      </PageHeader>

      <Box sx={{ p: { xs: 2, sm: 3, md: 3.5 }, overflow: "hidden" }}>
        {/* 4 stat cards (repensar) */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(4, 1fr)",
            },
            gap: 2,
            mb: 2,
          }}
        >
          {STAT_CARDS.filter((s) => s.col === 1).map((s) => (
            <StatCard
              key={s.label}
              label={s.label}
              value={s.value}
              sub={s.sub}
              Icon={s.Icon}
              color={s.color}
            />
          ))}
        </Box>

        {/* 2 wide cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
            gap: 2,
            mb: 3.5,
          }}
        >
          {STAT_CARDS.filter((s) => s.col === 2).map((s) => (
            <StatCard
              key={s.label}
              label={s.label}
              value={s.value}
              sub={s.sub}
              Icon={s.Icon}
              color={s.color}
            />
          ))}
        </Box>

        {/* Tabla */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 1.5,
          }}
        >
          <Typography variant="h6" sx={{ color: "text.primary" }}>
            Próximas Reservas
          </Typography>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            Hoy · 5 reservas
          </Typography>
        </Box>

        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ overflowX: "auto", borderRadius: 2 }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                {[
                  "Tipo",
                  "Espacio / Recurso",
                  "Usuario",
                  "Horario",
                  "Estado",
                ].map((col) => (
                  <TableCell key={col}>{col}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {RESERVAS.map((r, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <StatusBadge label={r.tipo} />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 500 }}>{r.recurso}</TableCell>
                  <TableCell>{r.usuario}</TableCell>
                  <TableCell
                    sx={{ fontFamily: "monospace", fontSize: "0.8rem" }}
                  >
                    {r.horario}
                  </TableCell>
                  <TableCell>
                    <StatusBadge label={r.estado} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </AdminLayout>
  );
}
