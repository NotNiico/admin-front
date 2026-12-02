import { useState } from "react";
import {
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import FilterBar from "../components/FilterBar";
import FilterSelect from "../components/FilterSelect";
import TableState from "../components/TableState";
import TableProgressBar from "../components/TableProgressBar";
import SortableTableHead, { type TableColumn } from "../components/SortableTableHead";
import ReservationDetailDrawer from "../components/ReservationDetailDrawer";
import { useAuth } from "../context/auth";
import { useSnackbar } from "../hooks/useSnackbar";
import { useFilteredTable } from "../hooks/useFilteredTable";
import { useConfirmModal } from "../hooks/useConfirmModal";
import { useOrganizationTimeZone } from "../hooks/useOrganizationTimeZone";
import {
  ORIGIN_OPTIONS,
  cancelReservation,
  getReservations,
  type ReservationDto,
  type ReservationOrigin,
} from "../services/reservationEndpoints";
import { formatPesos } from "../utils/coworkingRates";
import {
  BOOKING_STATUSES,
  BOOKING_STATUS_FILTERS,
  RESERVATION_STATUS_LABELS,
  displayReservationStatus,
  hasEnded,
} from "../utils/reservationStatus";
import DateRangeFilter from "../components/DateRangeFilter";
import { decodePeriod, encodePeriod, periodQuery, RESERVATION_RANGE_PRESETS } from "../utils/earnings";

const TYPE_LABEL: Record<string, string> = {
  Space: "Espacio",
  Resource: "Recurso",
};


const formatDate = (iso: string) => {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}`;
};

const formatTime = (iso: string) => {
  const d = new Date(iso);
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};

const CANCELLABLE = ["Pending", "Confirmed"];

const canCancel = (r: { status: string; endTime: string }) =>
  CANCELLABLE.includes(r.status) && !hasEnded(r.endTime);

const refundsOnCancel = (r: ReservationDto) => r.payment?.status === "Approved";

const PAGE_SIZE = 10;

const COLUMNS: TableColumn[] = [
  { label: "Usuario", sortKey: "user" },
  { label: "Tipo" },
  { label: "Espacio / Recurso" },
  { label: "Fecha", sortKey: "date" },
  { label: "Horario", sortKey: "time" },
  { label: "Estado" },
  { label: "Acciones" },
];

const isResource = (type: string) => type === "Resource";

export default function Reservations() {
  const snackbar = useSnackbar();
  const { user } = useAuth();
  const timeZone = useOrganizationTimeZone();
  const [selected, setSelected] = useState<ReservationDto | null>(null);

  const {
    rows: reservations,
    totalCount,
    loading,
    refreshing,
    reload,
    search,
    setSearch,
    filters,
    setFilter,
    isFiltered,
    clearFilters,
    page,
    setPage,
    sort,
    setSort,
  } = useFilteredTable({
    pageSize: PAGE_SIZE,
    filters: { type: "", status: "", origin: "", periodo: "" },
    defaultSort: { field: "date", direction: "desc" },
    fetcher: (query) =>
      getReservations({
        page: query.page,
        pageSize: query.pageSize,
        status: query.filters.status || BOOKING_STATUSES.join(","),
        type: query.filters.type || undefined,
        origin: (query.filters.origin as ReservationOrigin) || undefined,
        search: query.search || undefined,
        ...(query.filters.periodo ? periodQuery(decodePeriod(query.filters.periodo, timeZone), timeZone) : {}),
        sortBy: query.sort?.field,
        sortDir: query.sort?.direction,
      }),
    onError: (message) => snackbar.show(message, "error"),
    errorMessage: "Error al cargar las reservas",
  });

  const confirmModal = useConfirmModal(snackbar.show);

  const openCancel = (r: ReservationDto) => {
    const question = `¿Seguro que querés cancelar la reserva de ${r.userFullName} para "${r.targetName}"?`;
    const refunds = refundsOnCancel(r);
    confirmModal.open({
      title: "Cancelar reserva",
      description: refunds
        ? `${question} Es una reserva coworking pagada: se le devuelven ${formatPesos(r.payment!.amount)} a ${r.userFullName} y le avisamos por email.`
        : question,
      confirmLabel: refunds ? "Cancelar y devolver el pago" : "Cancelar reserva",
      onConfirm: async () => {
        await cancelReservation(r.id);
        setSelected(null);
        reload();
      },
      successMessage: refunds ? "Reserva cancelada y pago devuelto" : "Reserva cancelada",
      errorMessage: "Error al cancelar la reserva",
    });
  };

  return (
    <AdminLayout>
      <PageHeader title="Reservas" />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          placeholder="Buscar por usuario, email, espacio o recurso..."
          onReload={reload}
          reloading={refreshing}
        >
          <FilterSelect
            label="Tipo"
            value={filters.type}
            onChange={setFilter("type")}
            options={Object.entries(TYPE_LABEL).map(([value, label]) => ({ value, label }))}
            minWidth={120}
          />
          <FilterSelect
            label="Estado"
            value={filters.status}
            onChange={setFilter("status")}
            options={Object.entries(BOOKING_STATUS_FILTERS).map(([value, label]) => ({ value, label }))}
          />
          <DateRangeFilter
            value={filters.periodo ? decodePeriod(filters.periodo, timeZone) : null}
            onChange={(range) => setFilter("periodo")(encodePeriod(range))}
            onClear={() => setFilter("periodo")("")}
            timeZone={timeZone}
            emptyLabel="Todas las fechas"
            allowFuture
            presets={RESERVATION_RANGE_PRESETS}
          />
          {user?.organizationCoworkingEnabled && (
            <FilterSelect
              label="Origen"
              value={filters.origin}
              onChange={setFilter("origin")}
              options={ORIGIN_OPTIONS}
              allLabel="Todas"
              minWidth={170}
            />
          )}
        </FilterBar>

        <TableContainer
          component={Paper}
          sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}
        >
          <Table size="small">
            <SortableTableHead columns={COLUMNS} sort={sort} onSort={setSort} />
            <TableBody>
              <TableProgressBar columns={COLUMNS.length} active={refreshing} />
              <TableState
                loading={loading}
                isEmpty={reservations.length === 0}
                columns={COLUMNS.length}
                emptyMessage="Todavía no hay reservas agendadas en la organización"
                isFiltered={isFiltered}
                onClearFilters={clearFilters}
              >
                {reservations.map((r) => (
                  <TableRow
                    key={r.id}
                    hover
                    onClick={() => setSelected(r)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <span>{r.userFullName}</span>
                        {r.isCoworking && <StatusBadge label="Coworking" />}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={TYPE_LABEL[r.type] ?? r.type} />
                    </TableCell>
                    <TableCell>{r.targetName}</TableCell>
                    <TableCell>
                      {isResource(r.type)
                        ? `${formatDate(r.startTime)} – ${formatDate(r.endTime)}`
                        : formatDate(r.startTime)}
                    </TableCell>
                    <TableCell>
                      {isResource(r.type) ? (
                        <Typography variant="body2" color="text.disabled">
                          —
                        </Typography>
                      ) : (
                        `${formatTime(r.startTime)} – ${formatTime(r.endTime)}`
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={
                          RESERVATION_STATUS_LABELS[displayReservationStatus(r)] ?? r.status
                        }
                      />
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      {canCancel(r) ? (
                        <Button variant="danger" onClick={() => openCancel(r)}>
                          Cancelar
                        </Button>
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          —
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableState>
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={totalCount}
            page={page - 1}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            onPageChange={(_, newPage) => setPage(newPage + 1)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          />
        </TableContainer>
      </Box>

      <ReservationDetailDrawer
        reservation={selected}
        timeZone={timeZone}
        onClose={() => setSelected(null)}
        actions={
          selected && canCancel(selected) ? (
            <Button variant="danger" onClick={() => openCancel(selected)}>
              {refundsOnCancel(selected) ? "Cancelar y devolver el pago" : "Cancelar reserva"}
            </Button>
          ) : undefined
        }
      />

      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
