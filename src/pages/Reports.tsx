import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, Grid, LinearProgress, Paper, Stack } from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { useSearchParams } from "react-router-dom";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import DateRangeFilter from "../components/DateRangeFilter";
import OccupancyBars from "../components/reports/OccupancyBars";
import PeakHoursHeatmap from "../components/reports/PeakHoursHeatmap";
import ReservationsTrend from "../components/reports/ReservationsTrend";
import ApprovalOutcomes from "../components/reports/ApprovalOutcomes";
import ReportsLocked from "../components/reports/ReportsLocked";
import { useAuth } from "../context/auth";
import { useSnackbar } from "../hooks/useSnackbar";
import { useOrganizationTimeZone } from "../hooks/useOrganizationTimeZone";
import {
  downloadOccupancyReport,
  getOccupancyReport,
  type OccupancyReportDto,
} from "../services/reportEndpoints";
import {
  currentMonthRange,
  decodePeriod,
  encodePeriod,
  periodQuery,
  sameRange,
  saveBlob,
  type DayRange,
} from "../utils/earnings";
import { formatHours, formatRate } from "../utils/reports";

const TITLE = "Reportes";
const SUBTITLE = "Cuánto se reservan los espacios y recursos de tu organización";
const PERIOD_PARAM = "periodo";

export default function Reports() {
  const { user } = useAuth();

  if (!user?.organizationReportsEnabled) {
    return (
      <AdminLayout>
        <PageHeader title={TITLE} subtitle={SUBTITLE} />
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <ReportsLocked />
        </Box>
      </AdminLayout>
    );
  }

  return <OccupancyReport />;
}

function OccupancyReport() {
  const { show } = useSnackbar();
  const timeZone = useOrganizationTimeZone();
  const [params, setParams] = useSearchParams();
  const encoded = params.get(PERIOD_PARAM) ?? "";
  const period = decodePeriod(encoded, timeZone);

  const [data, setData] = useState<OccupancyReportDto | null>(null);
  const [failed, setFailed] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const changePeriod = (range: DayRange) => {
    const next = new URLSearchParams(params);
    if (sameRange(range, currentMonthRange(timeZone))) next.delete(PERIOD_PARAM);
    else next.set(PERIOD_PARAM, encodePeriod(range));
    setParams(next, { replace: true });
  };

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setFetching(true);
      try {
        const result = await getOccupancyReport(periodQuery(decodePeriod(encoded, timeZone), timeZone));
        if (ignore) return;
        setData(result);
        setFailed(false);
      } catch {
        if (!ignore) {
          setFailed(true);
          show("Error al cargar los reportes", "error");
        }
      } finally {
        if (!ignore) setFetching(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [timeZone, encoded, reloadKey, show]);

  const exportCsv = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const blob = await downloadOccupancyReport(periodQuery(period, timeZone));
      saveBlob(blob, `ocupacion-${period.start}-a-${period.end}.csv`);
    } catch {
      show("Error al exportar los reportes", "error");
    } finally {
      setExporting(false);
    }
  };

  const summary = data?.summary;
  const empty = data !== null && data.summary.totalReservations === 0;

  return (
    <AdminLayout>
      <PageHeader
        title={TITLE}
        subtitle={SUBTITLE}
        action={{ label: exporting ? "Exportando…" : "Exportar CSV", onClick: exportCsv }}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <Paper sx={{ p: 2, mb: 2 }}>
          <Stack direction="row" spacing={2} sx={{ alignItems: "center", justifyContent: "space-between" }}>
            <DateRangeFilter value={period} onChange={changePeriod} timeZone={timeZone} />
            <Button variant="outlined" startIcon={<RefreshRoundedIcon />} onClick={reload} disabled={fetching}>
              Recargar
            </Button>
          </Stack>
        </Paper>

        {fetching && data === null && <LinearProgress />}

        {failed && data === null && <Alert severity="error">No se pudieron cargar los reportes.</Alert>}

        {empty && (
          <Alert severity="info">
            No hay reservas en el período elegido. Probá con un período más largo o con el mes anterior.
          </Alert>
        )}

        {data && summary && !empty && (
          <Stack spacing={2} sx={{ opacity: fetching ? 0.55 : 1, transition: "opacity 150ms ease" }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <StatCard
                  label="Ocupación de espacios"
                  value={summary.spaceOccupancy === null ? "—" : formatRate(summary.spaceOccupancy)}
                  help={`${formatHours(summary.reservedHours)} reservadas de ${formatHours(summary.availableHours)} disponibles`}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <StatCard
                  label="Reservas confirmadas"
                  value={String(summary.completed + summary.scheduled)}
                  help={`${summary.completed} ya terminaron y ${summary.scheduled} están agendadas`}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                {summary.attendance ? (
                  <StatCard
                    label="Asistencia confirmada"
                    value={formatRate(summary.attendance.rate)}
                    help={`${summary.attendance.noShows} de ${summary.attendance.expected} reservas terminaron sin check-in`}
                  />
                ) : (
                  <StatCard
                    label="Cancelaciones"
                    value={formatRate(summary.cancellationRate)}
                    help={`${summary.cancelled} de ${summary.totalReservations} reservas del período`}
                  />
                )}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <StatCard
                  label="Usuarios que reservaron"
                  value={`${summary.usersWhoBooked} de ${summary.activeUsers}`}
                  help="Usuarios activos de la organización, sin clientes de coworking"
                />
              </Grid>
            </Grid>

            <OccupancyBars
              title="Ocupación por espacio"
              help="Horas con reserva confirmada sobre las horas del horario de atención."
              targets={data.spaces}
              emptyText="La organización no tiene espacios activos."
              one="espacio"
              many="espacios"
            />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, lg: 6 }}>
                <PeakHoursHeatmap cells={data.peakHours} />
              </Grid>
              <Grid size={{ xs: 12, lg: 6 }}>
                <ReservationsTrend buckets={data.trend} granularity={data.trendGranularity} />
              </Grid>
              <Grid size={{ xs: 12, lg: 6 }}>
                <OccupancyBars
                  title="Uso de recursos"
                  help="Unidades reservadas sobre las unidades disponibles en el horario de atención."
                  targets={data.resources}
                  emptyText="La organización no tiene recursos activos."
                  one="recurso"
                  many="recursos"
                />
              </Grid>
              <Grid size={{ xs: 12, lg: 6 }}>
                <ApprovalOutcomes approvals={data.approvals} />
              </Grid>
            </Grid>

            {summary.attendance && (
              <Alert severity="info">
                La asistencia sale del check-in que cada persona confirma desde la app al llegar. Las reservas sin
                check-in bloquearon {formatHours(summary.attendance.lostHours)} de espacios en el período. La tasa de
                cancelación fue del {formatRate(summary.cancellationRate)}.
              </Alert>
            )}

            {data.coworking && (
              <Alert severity="info">
                Los clientes de coworking reservaron {formatHours(data.coworking.hours)} en{" "}
                {data.coworking.reservations} reservas: el {formatRate(data.coworking.share)} de las horas reservadas
                de espacios.
              </Alert>
            )}
          </Stack>
        )}
      </Box>
    </AdminLayout>
  );
}
