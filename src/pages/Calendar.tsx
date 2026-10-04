import { useEffect, useState } from "react";
import { Box, Button, Divider, Paper, Skeleton, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import CalendarTabs from "../components/CalendarTabs";
import CalendarToolbar from "../components/CalendarToolbar";
import { useCalendarData } from "../hooks/useCalendarData";
import { useCalendarState } from "../hooks/useCalendarState";
import { getDashboard, type DashboardDto } from "../services/dashboardEndpoints";
import { SCOPE_TYPE, toIsoDay, visibleRange } from "../utils/calendar";

function summaryLine(summary: DashboardDto | null): string | undefined {
  if (!summary) return undefined;
  const booked = summary.today.confirmed + summary.today.pending;
  const reservations = booked === 1 ? "1 reserva" : `${booked} reservas`;
  if (summary.pendingApprovals === 0) return `Hoy hay ${reservations}. No hay solicitudes pendientes.`;
  const requests =
    summary.pendingApprovals === 1
      ? "1 solicitud espera tu decisión"
      : `${summary.pendingApprovals} solicitudes esperan tu decisión`;
  return `Hoy hay ${reservations} · ${requests}.`;
}

export default function Calendar() {
  const navigate = useNavigate();
  const { view, scope, anchor, setView, setScope, setDate } = useCalendarState();
  const { from, to } = visibleRange(view, anchor);
  const calendar = useCalendarData(toIsoDay(from), toIsoDay(to), SCOPE_TYPE[scope]);

  const [summary, setSummary] = useState<DashboardDto | null>(null);
  const [summaryKey, setSummaryKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      try {
        const data = await getDashboard();
        if (!ignore) setSummary(data);
      } catch {
        if (!ignore) setSummary(null);
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, [summaryKey]);

  const reload = () => {
    calendar.reload();
    setSummaryKey((k) => k + 1);
  };

  const pending = summary?.pendingApprovals ?? 0;

  return (
    <AdminLayout>
      <PageHeader title="Calendario" subtitle={summaryLine(summary)}>
        {pending > 0 && (
          <Button variant="soft" color="warning" onClick={() => navigate("/solicitudes")}>
            Revisar {pending === 1 ? "1 solicitud" : `${pending} solicitudes`}
          </Button>
        )}
        <Button variant="brand" loading={calendar.loading} onClick={reload}>
          Recargar
        </Button>
      </PageHeader>

      <Box sx={{ px: { xs: 2, sm: 3, md: 4 }, pb: { xs: 2, sm: 3, md: 4 } }}>
        <CalendarTabs value={scope} onChange={setScope} />
        <Divider />

        <Stack spacing={2.5} sx={{ pt: 2.5 }}>
          <CalendarToolbar view={view} anchor={anchor} onViewChange={setView} onDateChange={setDate} />

          <Paper sx={{ minHeight: 480, p: 3 }}>
            {calendar.loading && !calendar.data ? (
              <Skeleton variant="rounded" height={432} />
            ) : calendar.error ? (
              <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
                <Typography>No se pudo cargar el calendario.</Typography>
                <Button variant="outlined" onClick={calendar.reload}>
                  Reintentar
                </Button>
              </Stack>
            ) : (
              <Typography color="text.secondary">
                {calendar.data?.reservations.length ?? 0} reservas en este período.
              </Typography>
            )}
          </Paper>
        </Stack>
      </Box>
    </AdminLayout>
  );
}
