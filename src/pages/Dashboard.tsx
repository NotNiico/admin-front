import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
  useTheme,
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
import TableState from "../components/TableState";
import { useSnackbar } from "../hooks/useSnackbar";
import { getDashboard, type DashboardDto } from "../services/dashboardEndpoints";

const TYPE_LABEL: Record<string, string> = { Space: "Espacio", Resource: "Recurso" };
const STATUS_LABEL: Record<string, string> = {
  Pending: "Pendiente",
  Confirmed: "Confirmado",
  Cancelled: "Cancelado",
  Rejected: "Rechazado",
};

const COLUMNS = ["Tipo", "Espacio / Recurso", "Usuario", "Horario", "Estado"];

const formatTime = (iso: string) => {
  const d = new Date(iso);
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};

const todayDate = new Date();
const todayLabel = `${String(todayDate.getDate()).padStart(2, "0")}/${String(todayDate.getMonth() + 1).padStart(2, "0")}/${todayDate.getFullYear()}`;

type StatColor = "primary" | "secondary" | "success" | "warning" | "error" | "info";

interface Stat {
  label: string;
  value: string;
  sub: string;
  Icon: typeof TrendingUpRoundedIcon;
  color: StatColor;
}

function StatCard({ label, value, sub, Icon, color }: Stat) {
  const theme = useTheme();
  const tint = theme.palette[color].main;

  return (
    <Paper
      elevation={1}
      sx={{
        p: 3,
        height: "100%",
        cursor: "default",
        transition: "all 200ms ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: `0 8px 24px ${alpha(tint, 0.18)}`,
          borderColor: alpha(tint, 0.3),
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
        <Typography variant="sectionLabel">{label}</Typography>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 2,
            bgcolor: alpha(tint, theme.palette.mode === "light" ? 0.1 : 0.15),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon sx={{ fontSize: 18, color: tint }} />
        </Box>
      </Box>

      <Typography variant="h1" sx={{ mb: 1 }}>
        {value}
      </Typography>
      <Typography variant="metaText">{sub}</Typography>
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

  const todayStats: Stat[] = [
    { label: "Reservas hoy", value: String(data?.today.total ?? "—"), sub: "Total del día", Icon: TrendingUpRoundedIcon, color: "secondary" },
    { label: "Confirmadas", value: String(data?.today.confirmed ?? "—"), sub: `${confirmedPct}% del total`, Icon: CheckCircleRoundedIcon, color: "success" },
    { label: "Pendientes", value: String(data?.today.pending ?? "—"), sub: "Requieren acción", Icon: HourglassEmptyRoundedIcon, color: "warning" },
    { label: "Canceladas", value: String(data?.today.cancelled ?? "—"), sub: "Liberadas", Icon: CancelRoundedIcon, color: "error" },
  ];

  const orgStats: Stat[] = [
    { label: "Sin decisión", value: String(data?.pendingApprovals ?? "—"), sub: "Esperando decisión", Icon: HelpOutlineRoundedIcon, color: "primary" },
    { label: "Usuarios activos", value: String(data?.activeUsers ?? "—"), sub: "En la organización", Icon: PeopleRoundedIcon, color: "info" },
  ];

  const renderStats = (stats: Stat[], columns: number) => (
    <Grid container spacing={2}>
      {stats.map((stat) => (
        <Grid key={stat.label} size={{ xs: 12, sm: 6, md: 12 / columns }}>
          {loading ? (
            <Skeleton variant="rounded" height={120} />
          ) : (
            <StatCard {...stat} />
          )}
        </Grid>
      ))}
    </Grid>
  );

  return (
    <AdminLayout>
      <PageHeader title="Dashboard" subtitle={`Resumen del día · ${todayLabel}`} />

      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <Box sx={{ mb: 2 }}>{renderStats(todayStats, 4)}</Box>
        <Box sx={{ mb: 4 }}>{renderStats(orgStats, 2)}</Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="h6">Próximas Reservas</Typography>
          {!loading && (
            <Typography variant="metaText">
              Hoy · {data?.upcomingReservations.length ?? 0} reservas
            </Typography>
          )}
        </Box>

        <TableContainer component={Paper} elevation={1}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {COLUMNS.map((col) => (
                  <TableCell key={col}>{col}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              <TableState
                loading={loading}
                isEmpty={(data?.upcomingReservations.length ?? 0) === 0}
                columns={COLUMNS.length}
                emptyMessage="No hay reservas próximas"
              >
                {data?.upcomingReservations.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <StatusBadge label={TYPE_LABEL[r.type] ?? r.type} />
                    </TableCell>
                    <TableCell>{r.targetName}</TableCell>
                    <TableCell>{r.userFullName}</TableCell>
                    <TableCell sx={{ fontFamily: "monospace" }}>
                      {formatTime(r.startTime)} – {formatTime(r.endTime)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={STATUS_LABEL[r.status] ?? r.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableState>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {snackbar.Snackbar}
    </AdminLayout>
  );
}
