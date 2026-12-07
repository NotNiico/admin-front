import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Grid,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import DetailDrawer from "../components/DetailDrawer";
import FilterBar from "../components/FilterBar";
import FilterSelect from "../components/FilterSelect";
import TableState from "../components/TableState";
import TableProgressBar from "../components/TableProgressBar";
import CoworkingDisabledAlert from "../components/CoworkingDisabledAlert";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/auth";
import { useSnackbar } from "../hooks/useSnackbar";
import { MIN_PROGRESS_MS, useFilteredTable } from "../hooks/useFilteredTable";
import { getMyOrganization } from "../services/organizationEndpoints";
import { getSpaces } from "../services/spaceEndpoints";
import {
  downloadMyEarnings,
  getMyEarnings,
  type EarningsDto,
  type EarningsMovementDto,
} from "../services/earningsEndpoints";
import DateRangeFilter from "../components/DateRangeFilter";
import {
  KIND_LABEL,
  currentMonthRange,
  decodePeriod,
  earningsQuery,
  encodePeriod,
  formatAmount,
  formatDateTime,
  formatLongDay,
  formatPercent,
  reservationSlot,
  saveBlob,
  sameRange,
  type DayRange,
} from "../utils/earnings";
import { matchesSearch } from "../utils/textMatching";

const PAGE_SIZE = 10;

const COLUMNS = ["Fecha", "Tipo", "Espacio", "Reserva", "Cliente", "Bruto", "Comisión", "Neto"];
const AMOUNT_COLUMNS = new Set(["Bruto", "Comisión", "Neto"]);

const TITLE = "Ingresos";
const SUBTITLE = "Lo que cobraste por las reservas coworking y la comisión de Optimeet";

interface OrganizationContext {
  timeZone: string;
  spaces: { value: string; label: string }[];
}

export default function Earnings() {
  const { user } = useAuth();

  if (!user?.organizationCoworkingEnabled) {
    return (
      <AdminLayout>
        <PageHeader title={TITLE} subtitle={SUBTITLE} />
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <CoworkingDisabledAlert />
        </Box>
      </AdminLayout>
    );
  }

  return <EarningsReport />;
}

function EarningsReport() {
  const snackbar = useSnackbar();
  const { show } = snackbar;

  const { search, setSearch, filters, setFilter, clearFilters, setPage, paginate } =
    useFilteredTable({ pageSize: PAGE_SIZE, filters: { periodo: "", espacio: "" } });

  const [context, setContext] = useState<OrganizationContext | null>(null);
  const [data, setData] = useState<EarningsDto | null>(null);
  const [failed, setFailed] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState<EarningsMovementDto | null>(null);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const [org, spaces] = await Promise.all([getMyOrganization(), getSpaces()]);
        if (ignore) return;
        setContext({
          timeZone: org.timeZoneId,
          spaces: spaces
            .filter((s) => s.isCoworking)
            .map((s) => ({ value: String(s.id), label: s.name })),
        });
      } catch {
        if (!ignore) {
          setFailed(true);
          show("Error al cargar los ingresos", "error");
        }
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [show]);

  const timeZone = context?.timeZone ?? null;
  const period = timeZone ? decodePeriod(filters.periodo, timeZone) : null;

  const changePeriod = (range: DayRange) => {
    if (!timeZone) return;
    setFilter("periodo")(sameRange(range, currentMonthRange(timeZone)) ? "" : encodePeriod(range));
  };

  useEffect(() => {
    if (!timeZone) return;
    let ignore = false;

    const load = async () => {
      setFetching(true);
      const startedAt = Date.now();
      try {
        const range = decodePeriod(filters.periodo, timeZone);
        const result = await getMyEarnings(earningsQuery(range, filters.espacio, timeZone));
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        setData(result);
        setFailed(false);
      } catch {
        if (!ignore) {
          setFailed(true);
          show("Error al cargar los ingresos", "error");
        }
      } finally {
        if (!ignore) setFetching(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [timeZone, filters.periodo, filters.espacio, reloadKey, show]);

  const exportCsv = async () => {
    if (!timeZone || !period || exporting) return;
    setExporting(true);
    try {
      const blob = await downloadMyEarnings(earningsQuery(period, filters.espacio, timeZone));
      saveBlob(blob, `ingresos-${period.start}-a-${period.end}.csv`);
    } catch {
      show("Error al exportar los ingresos", "error");
    } finally {
      setExporting(false);
    }
  };

  const loading = data === null && !failed;
  const refreshing = fetching && data !== null;

  const movements = (data?.movements ?? []).filter((m) =>
    matchesSearch(search, m.customerName, m.customerEmail, m.spaceName, m.operationId),
  );
  const { page: currentPage, rows: paginated } = paginate(movements);

  return (
    <AdminLayout>
      <PageHeader
        title={TITLE}
        subtitle={SUBTITLE}
        action={{ label: exporting ? "Exportando…" : "Exportar CSV", onClick: exportCsv }}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          placeholder="Buscar por cliente, espacio o Nº de operación..."
          onReload={reload}
          reloading={refreshing}
        >
          {timeZone && period && (
            <DateRangeFilter value={period} onChange={changePeriod} timeZone={timeZone} />
          )}
          <FilterSelect
            label="Espacio"
            allLabel="Todos los espacios"
            value={filters.espacio}
            onChange={setFilter("espacio")}
            options={context?.spaces ?? []}
            minWidth={180}
          />
        </FilterBar>

        {data && (
          <Stack spacing={2} sx={{ mb: 2, opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <StatCard label="Cobrado" value={formatAmount(data.summary.charged)} help="Lo que pagaron los clientes" />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <StatCard
                  label="Comisión Optimeet"
                  value={formatAmount(data.summary.commission)}
                  help={`${formatPercent(data.commissionPercent)} de cada cobro`}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <StatCard label="Ingreso neto" value={formatAmount(data.summary.net)} help="Lo que te queda" />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <StatCard label="Reembolsado" value={formatAmount(data.summary.refunded)} help="Devuelto a los clientes" />
              </Grid>
            </Grid>

            <Paper sx={{ p: 2.5 }}>
              <Typography variant="sectionLabel" color="text.secondary" component="p">
                Saldo de la organización
              </Typography>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={{ xs: 2, sm: 5 }}
                sx={{ mt: 1.5 }}
              >
                <Box>
                  <Typography variant="h3" component="p">
                    {formatAmount(data.balance.available)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Disponible
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h3" component="p" color="text.secondary">
                    {formatAmount(data.balance.pending)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    A confirmar
                  </Typography>
                </Box>
              </Stack>
              <Typography variant="metaText" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
                "A confirmar" son reservas que todavía se pueden reembolsar: las que esperan tu aprobación y
                las confirmadas que empiezan dentro de más de 24 horas. Pasan a disponible solas cuando
                faltan menos de 24 horas para el inicio. El saldo es de toda la organización, sin filtros.
              </Typography>
              {data.balance.available < 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  El saldo disponible es negativo porque se devolvieron pagos de reservas que ya se habían
                  liquidado. Se compensa con las próximas ventas: no se liquida nada hasta que el saldo vuelva a
                  ser positivo.
                </Alert>
              )}
              {timeZone &&
                (data.payoutAccount ? (
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    Próxima liquidación: <strong>{formatLongDay(data.nextPayout.date, timeZone)}</strong>
                    {data.nextPayout.estimatedAmount > 0
                      ? `, ${formatAmount(data.nextPayout.estimatedAmount)} a ${data.payoutAccount.maskedNumber} si no hay cambios.`
                      : `, a ${data.payoutAccount.maskedNumber}. Hoy no hay saldo disponible para liquidar.`}
                  </Typography>
                ) : (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    Todavía no cargaste la cuenta donde Optimeet te transfiere lo que cobrás. El saldo disponible
                    se acumula hasta que la cargues en{" "}
                    <Link component={RouterLink} to="/mi-organizacion">
                      Mi organización
                    </Link>
                    .
                  </Alert>
                ))}
            </Paper>
          </Stack>
        )}

        <TableContainer
          component={Paper}
          sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                {COLUMNS.map((col) => (
                  <TableCell key={col} align={AMOUNT_COLUMNS.has(col) ? "right" : "left"}>
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              <TableProgressBar columns={COLUMNS.length} active={refreshing} />
              <TableState
                loading={loading}
                isEmpty={movements.length === 0}
                columns={COLUMNS.length}
                emptyMessage="No hubo cobros ni reembolsos en este período."
                isFiltered={search.trim() !== "" || filters.espacio !== ""}
                onClearFilters={clearFilters}
              >
                {timeZone &&
                  paginated.map((m) => (
                    <TableRow key={m.entryId} hover onClick={() => setSelected(m)} sx={{ cursor: "pointer" }}>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>{formatDateTime(m.occurredAt, timeZone)}</TableCell>
                      <TableCell>
                        <StatusBadge label={KIND_LABEL[m.kind]} />
                      </TableCell>
                      <TableCell>
                        {m.kind === "Payout" ? `Transferencia a ${m.payoutAccount ?? "la cuenta"}` : (m.spaceName ?? "—")}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>{reservationSlot(m, timeZone) ?? "—"}</TableCell>
                      <TableCell>
                        <Typography variant="body2">{m.customerName ?? "—"}</Typography>
                        {m.customerEmail && (
                          <Typography variant="metaText" color="text.secondary">
                            {m.customerEmail}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="right">{formatAmount(m.gross)}</TableCell>
                      <TableCell align="right">{formatAmount(m.commission)}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {formatAmount(m.net)}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableState>
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={movements.length}
            page={currentPage - 1}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            onPageChange={(_, newPage) => setPage(newPage + 1)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          />
        </TableContainer>

        {data && (
          <Typography variant="metaText" color="text.secondary" sx={{ display: "block", mt: 2 }}>
            Optimeet retiene el {formatPercent(data.commissionPercent)} de cada reserva coworking. El cliente paga
            el precio publicado y la comisión se descuenta de tu ingreso. Si una reserva se reembolsa, la comisión
            también se devuelve.
          </Typography>
        )}
      </Box>

      <DetailDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={
          selected
            ? `${KIND_LABEL[selected.kind]} · ${formatAmount(selected.kind === "Payout" ? -selected.net : selected.gross)}`
            : ""
        }
        subtitle={selected && timeZone ? formatDateTime(selected.occurredAt, timeZone) : undefined}
        statusLabel={selected ? KIND_LABEL[selected.kind] : undefined}
        sections={
          selected && selected.kind === "Payout"
            ? [
                {
                  title: "Transferencia",
                  rows: [
                    { label: "Monto transferido", value: formatAmount(-selected.net) },
                    { label: "Cuenta de destino", value: selected.payoutAccount },
                    { label: "Nº de transferencia", value: selected.operationId },
                  ],
                },
              ]
            : selected && timeZone
            ? [
                {
                  title: "Montos",
                  rows: [
                    { label: "Bruto", value: formatAmount(selected.gross) },
                    { label: "Comisión Optimeet", value: formatAmount(selected.commission) },
                    { label: "Neto", value: formatAmount(selected.net) },
                    { label: "Nº de operación", value: selected.operationId },
                  ],
                },
                {
                  title: "Reserva",
                  rows: [
                    { label: "Nº de reserva", value: selected.reservationId ? `#${selected.reservationId}` : null },
                    { label: "Espacio", value: selected.spaceName },
                    { label: "Día y horario", value: reservationSlot(selected, timeZone) },
                  ],
                },
                {
                  title: "Cliente",
                  rows: [
                    { label: "Nombre", value: selected.customerName },
                    { label: "Email", value: selected.customerEmail },
                  ],
                },
              ]
            : []
        }
      />

      {snackbar.Snackbar}
    </AdminLayout>
  );
}
