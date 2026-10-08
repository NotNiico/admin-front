import { useEffect, useMemo, useState } from "react";
import { Box, Button, Divider, Paper, Skeleton, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import CalendarTabs from "../components/CalendarTabs";
import CalendarDayView from "../components/CalendarDayView";
import CalendarFilters from "../components/CalendarFilters";
import CalendarMonthView from "../components/CalendarMonthView";
import CalendarToolbar from "../components/CalendarToolbar";
import CalendarWeekView from "../components/CalendarWeekView";
import ReservationDetailDrawer from "../components/ReservationDetailDrawer";
import { usePendingApprovals } from "../context/pendingApprovals";
import { useApprovalDecision } from "../hooks/useApprovalDecision";
import { useBookableTargets } from "../hooks/useBookableTargets";
import { useCalendarData } from "../hooks/useCalendarData";
import { useCalendarState } from "../hooks/useCalendarState";
import { getDashboard, type CalendarReservation, type DashboardDto } from "../services/dashboardEndpoints";
import { SCOPE_TYPE, toIsoDay, visibleRange, zonedDays } from "../utils/calendar";
import { applyCalendarFilters, isFiltering } from "../utils/calendarFilters";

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
  const state = useCalendarState();
  const { view, scope, anchor, setView, setScope, setDate, openDay } = state;
  const { from, to } = visibleRange(view, anchor);
  const calendar = useCalendarData(toIsoDay(from), toIsoDay(to), SCOPE_TYPE[scope]);
  const targets = useBookableTargets(scope);

  const filters = useMemo(
    () => ({ search: state.search, status: state.status, target: state.target }),
    [state.search, state.status, state.target],
  );
  const reservations = useMemo(
    () => (calendar.data ? applyCalendarFilters(calendar.data.reservations, filters) : []),
    [calendar.data, filters],
  );
  const filtering = isFiltering(filters);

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

  const [selected, setSelected] = useState<CalendarReservation | null>(null);
  const { refresh: refreshPendingBadge } = usePendingApprovals();
  const decision = useApprovalDecision(() => {
    setSelected(null);
    reload();
    refreshPendingBadge();
  });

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
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={{ xs: 1.5, md: 2 }}
          sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", md: "center" }, pt: { xs: 1, md: 0 } }}
        >
          <CalendarTabs value={scope} onChange={setScope} />
          <CalendarFilters
            filters={filters}
            targets={targets}
            onSearchChange={state.setSearch}
            onStatusChange={state.setStatus}
            onTargetChange={state.setTarget}
            onClear={state.clearFilters}
          />
        </Stack>
        <Divider sx={{ mt: { xs: 1.5, md: 0 } }} />

        <Stack spacing={2.5} sx={{ pt: 2.5 }}>
          <CalendarToolbar view={view} anchor={anchor} onViewChange={setView} onDateChange={setDate} />

          {calendar.data && filtering && reservations.length === 0 && (
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", flexWrap: "wrap" }} useFlexGap>
              <Typography variant="body2" color="text.secondary">
                No hay reservas que coincidan con la búsqueda en este período.
              </Typography>
              <Button variant="text" onClick={state.clearFilters}>
                Quitar filtros
              </Button>
            </Stack>
          )}

          {calendar.loading && !calendar.data ? (
            <Skeleton variant="rounded" height={480} />
          ) : calendar.error || !calendar.data ? (
            <Paper sx={{ p: 3 }}>
              <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
                <Typography>No se pudo cargar el calendario.</Typography>
                <Button variant="outlined" onClick={calendar.reload}>
                  Reintentar
                </Button>
              </Stack>
            </Paper>
          ) : (
            <Paper
              sx={{
                overflow: "hidden",
                opacity: calendar.loading ? 0.55 : 1,
                transition: "opacity 150ms ease",
              }}
            >
              {view === "semana" ? (
                <CalendarWeekView
                  days={zonedDays(from, to, calendar.data.timeZoneId)}
                  reservations={reservations}
                  timeZone={calendar.data.timeZoneId}
                  targets={targets}
                  showType={scope === "todas"}
                  onSelect={setSelected}
                />
              ) : view === "dia" ? (
                <CalendarDayView
                  day={zonedDays(from, to, calendar.data.timeZoneId)[0]}
                  reservations={reservations}
                  timeZone={calendar.data.timeZoneId}
                  targets={targets}
                  scope={scope}
                  onSelect={setSelected}
                />
              ) : (
                <CalendarMonthView
                  days={zonedDays(from, to, calendar.data.timeZoneId)}
                  month={anchor.month()}
                  reservations={reservations}
                  timeZone={calendar.data.timeZoneId}
                  targets={targets}
                  onSelect={setSelected}
                  onOpenDay={openDay}
                />
              )}
            </Paper>
          )}
        </Stack>
      </Box>

      <ReservationDetailDrawer
        reservation={selected}
        timeZone={calendar.data?.timeZoneId ?? "America/Argentina/Buenos_Aires"}
        onClose={() => setSelected(null)}
        onDecide={decision.decide}
      />
      {decision.confirmModal.Modal}
      {decision.snackbar.Snackbar}
    </AdminLayout>
  );
}
