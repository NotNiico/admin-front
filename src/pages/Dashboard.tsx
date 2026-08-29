import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  alpha,
  useTheme
} from "@mui/material";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import HourglassEmptyRoundedIcon from "@mui/icons-material/HourglassEmptyRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import PeopleRoundedIcon from "@mui/icons-material/PeopleRounded";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import { useSnackbar } from "../hooks/useSnackbar";
import { BRAND } from "../theme";
import { getDashboard, type DashboardDto } from "../services/dashboardEndpoints";

const TYPE_LABEL: Record<string, string> = { Space: "Espacio", Resource: "Recurso" };
const STATUS_LABEL: Record<string, string> = {
  Pending: "Pendiente",
  Confirmed: "Confirmado",
  Cancelled: "Cancelado",
  Rejected: "Rechazado",
};

const formatTime = (iso: string) => {
  const d = new Date(iso);
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};

const todayDate = new Date();
const todayLabel = `${String(todayDate.getDate()).padStart(2, "0")}/${String(todayDate.getMonth() + 1).padStart(2, "0")}/${todayDate.getFullYear()}`;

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
        p: 3,
        borderRadius: 3,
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
          mb: 2,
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
            borderRadius: 2,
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
          mb: 1,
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
  const [data, setData] = useState<DashboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const snackbar = useSnackbar();
  const { show } = snackbar;

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const dashboard = await getDashboard();
        if (!ignore) setData(dashboard);
      } catch {
        if (!ignore) show("Error al cargar el dashboard", "error");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [show]);

  const confirmedPct = data
    ? Math.round((data.today.confirmed / (data.today.total || 1)) * 100)
    : 0;

  const row1 = [
    { label: "Reservas hoy", value: String(data?.today.total ?? "—"), sub: "Total del día", Icon: TrendingUpRoundedIcon, color: BRAND.primary },
    { label: "Confirmadas", value: String(data?.today.confirmed ?? "—"), sub: `${confirmedPct}% del total`, Icon: CheckCircleRoundedIcon, color: "#16A34A" },
    { label: "Pendientes", value: String(data?.today.pending ?? "—"), sub: "Requieren acción", Icon: HourglassEmptyRoundedIcon, color: "#D97706" },
    { label: "Canceladas", value: String(data?.today.cancelled ?? "—"), sub: "Liberadas", Icon: CancelRoundedIcon, color: "#E53E3E" },
  ];

  const row2 = [
    { label: "Sin decisión", value: String(data?.pendingApprovals ?? "—"), sub: "Esperando decisión", Icon: HelpOutlineRoundedIcon, color: BRAND.accent },
    { label: "Usuarios activos", value: String(data?.activeUsers ?? "—"), sub: "En la organización", Icon: PeopleRoundedIcon, color: BRAND.primaryDark },
  ];

  return (
    <AdminLayout>
      <PageHeader title="Dashboard" subtitle={`Resumen del día · ${todayLabel}`} />

      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        {loading ? (
          <>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                gap: 2,
                mb: 2,
              }}
            >
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} variant="rounded" height={120} />
              ))}
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                gap: 2,
                mb: 4,
              }}
            >
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} variant="rounded" height={120} />
              ))}
            </Box>
          </>
        ) : (
          <>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                gap: 2,
                mb: 2,
              }}
            >
              {row1.map((s) => (
                <StatCard key={s.label} {...s} />
              ))}
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                gap: 2,
                mb: 4,
              }}
            >
              {row2.map((s) => (
                <StatCard key={s.label} {...s} />
              ))}
            </Box>
          </>
        )}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="h6" sx={{ color: "text.primary" }}>
            Próximas Reservas
          </Typography>
          {!loading && (
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              Hoy · {data?.upcomingReservations.length ?? 0} reservas
            </Typography>
          )}
        </Box>

        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ overflowX: "auto", borderRadius: 2 }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                {["Tipo", "Espacio / Recurso", "Usuario", "Horario", "Estado"].map((col) => (
                  <TableCell key={col}>{col}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton variant="text" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (data?.upcomingReservations.length ?? 0) === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography sx={{ textAlign: "center", py: 4, color: "#9CA3AF", fontSize: 14 }}>
                      No hay reservas próximas
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                data!.upcomingReservations.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <StatusBadge label={TYPE_LABEL[r.type] ?? r.type} />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{r.targetName}</TableCell>
                    <TableCell>{r.userFullName}</TableCell>
                    <TableCell sx={{ fontFamily: "monospace", fontSize: "0.8rem" }}>
                      {formatTime(r.startTime)} – {formatTime(r.endTime)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={STATUS_LABEL[r.status] ?? r.status} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {snackbar.Snackbar}
    </AdminLayout>
  );
}
