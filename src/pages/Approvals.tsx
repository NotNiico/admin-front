import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Tooltip,
  Typography
} from "@mui/material";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import FilterBar from "../components/FilterBar";
import FilterSelect from "../components/FilterSelect";
import TableState from "../components/TableState";
import TableProgressBar from "../components/TableProgressBar";
import SortableTableHead, { type TableColumn } from "../components/SortableTableHead";
import DetailDrawer from "../components/DetailDrawer";
import { usePendingApprovals } from "../context/pendingApprovals";
import { useSnackbar } from "../hooks/useSnackbar";
import { useFilteredTable } from "../hooks/useFilteredTable";
import { useConfirmModal } from "../hooks/useConfirmModal";
import {
  approveApproval,
  getApprovals,
  rejectApproval,
  type ApprovalDto
} from "../services/approvalEndpoints";

const STATUS_LABEL: Record<string, string> = {
  Pending: "Pendiente",
  Approved: "Aprobado",
  Rejected: "Rechazado",
  Expired: "Vencida",
  Cancelled: "Cancelado",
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

const isResource = (type: string) => type === "Resource";

const PAGE_SIZE = 10;

const COLUMNS: TableColumn[] = [
  { label: "# Solicitud" },
  { label: "Solicitante", sortKey: "user" },
  { label: "Espacio / Recurso" },
  { label: "Fecha", sortKey: "date" },
  { label: "Horario", sortKey: "time" },
  { label: "Estado" },
  { label: "Acciones" },
];

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()} ${formatTime(iso)}`;
};

const formatReservationRange = (a: ApprovalDto) =>
  isResource(a.reservationType)
    ? `${formatDate(a.startTime)} – ${formatDate(a.endTime)}`
    : `${formatDate(a.startTime)} · ${formatTime(a.startTime)} – ${formatTime(a.endTime)}`;

export default function Approvals() {
  const [selected, setSelected] = useState<ApprovalDto | null>(null);

  const snackbar = useSnackbar();
  const { count: pendientes, refresh: refreshPendingBadge } = usePendingApprovals();

  const {
    rows,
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
    filters: { status: "" },
    initialFilters: { status: "Pending" },
    fetcher: (query) =>
      getApprovals({
        status: query.filters.status || undefined,
        search: query.search || undefined,
        page: query.page,
        pageSize: query.pageSize,
        sortBy: query.sort?.field,
        sortDir: query.sort?.direction,
      }),
    onError: (message) => snackbar.show(message, "error"),
    errorMessage: "Error al cargar las solicitudes",
  });

  const confirmModal = useConfirmModal(snackbar.show);

  const openApprove = (a: ApprovalDto) =>
    confirmModal.open({
      title: "Aprobar solicitud",
      description: `¿Seguro que querés aprobar la solicitud de ${a.requesterName ?? "este usuario"} para "${a.targetName ?? "este espacio"}"?`,
      confirmLabel: "Aprobar",
      confirmColor: "primary",
      input: {
        label: "Comentario (opcional)",
        placeholder: "Nota para el solicitante",
        maxLength: 500,
        multiline: true,
        rows: 2,
      },
      onConfirm: async (comments) => {
        await approveApproval(a.id, comments);
        setSelected(null);
        reload();
        refreshPendingBadge();
      },
      successMessage: "Solicitud aprobada",
      errorMessage: "Error al aprobar la solicitud",
    });

  const openReject = (a: ApprovalDto) =>
    confirmModal.open({
      title: "Rechazar solicitud",
      description: `¿Seguro que querés rechazar la solicitud de ${a.requesterName ?? "este usuario"} para "${a.targetName ?? "este espacio"}"?`,
      confirmLabel: "Rechazar",
      confirmColor: "error",
      input: {
        label: "Motivo (opcional)",
        placeholder: "Por qué se rechaza la solicitud",
        maxLength: 500,
        multiline: true,
        rows: 2,
      },
      onConfirm: async (comments) => {
        await rejectApproval(a.id, comments);
        setSelected(null);
        reload();
        refreshPendingBadge();
      },
      successMessage: "Solicitud rechazada",
      errorMessage: "Error al rechazar la solicitud",
    });

  return (
    <AdminLayout>
      <PageHeader
        title="Solicitudes"
        subtitle={`${pendientes} solicitud${pendientes !== 1 ? "es" : ""} pendiente${pendientes !== 1 ? "s" : ""} de revisión`}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        {pendientes > 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Tenés {pendientes} solicitud{pendientes !== 1 ? "es" : ""} pendiente{pendientes !== 1 ? "s" : ""} que requieren tu atención.
          </Alert>
        )}

        <FilterBar
          search={search}
          onSearchChange={setSearch}
          placeholder="Buscar por solicitante, espacio o n° de solicitud..."
          onReload={reload}
          reloading={refreshing}
        >
          <FilterSelect
            label="Estado"
            value={filters.status}
            onChange={setFilter("status")}
            options={[
              { value: "Pending", label: "Pendientes" },
              { value: "Approved", label: "Aprobadas" },
              { value: "Rejected", label: "Rechazadas" },
              { value: "Expired", label: "Vencidas" },
              { value: "Cancelled", label: "Canceladas" },
            ]}
            allLabel="Todas"
            minWidth={160}
          />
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
                isEmpty={rows.length === 0}
                columns={COLUMNS.length}
                emptyMessage="Todavía no hay solicitudes de aprobación"
                isFiltered={isFiltered}
                onClearFilters={clearFilters}
              >
                {rows.map((a) => (
                  <TableRow
                    key={a.id}
                    hover
                    onClick={() => setSelected(a)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell>APR-{String(a.id).padStart(3, "0")}</TableCell>
                    <TableCell>{a.requesterName ?? "—"}</TableCell>
                    <TableCell>{a.targetName ?? "—"}</TableCell>
                    <TableCell>
                      {isResource(a.reservationType)
                        ? `${formatDate(a.startTime)} – ${formatDate(a.endTime)}`
                        : formatDate(a.startTime)}
                    </TableCell>
                    <TableCell>
                      {isResource(a.reservationType) ? (
                        <Typography variant="body2" color="text.disabled">
                          —
                        </Typography>
                      ) : (
                        `${formatTime(a.startTime)} – ${formatTime(a.endTime)}`
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={STATUS_LABEL[a.status] ?? a.status} />
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <Tooltip title="Ver detalle">
                          <IconButton
                            size="small"
                            aria-label={`Ver detalle de la solicitud APR-${String(a.id).padStart(3, "0")}`}
                            onClick={() => setSelected(a)}
                            sx={{ color: "text.secondary" }}
                          >
                            <VisibilityRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {a.status === "Pending" && (
                          <>
                            <Button
                              variant="soft"
                              color="success"
                              onClick={() => openApprove(a)}
                            >
                              ✓ Aprobar
                            </Button>
                            <Button
                              variant="danger"
                              onClick={() => openReject(a)}
                            >
                              ✗ Rechazar
                            </Button>
                          </>
                        )}
                      </Stack>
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

      <DetailDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `APR-${String(selected.id).padStart(3, "0")}` : ""}
        subtitle="Solicitud de aprobación"
        statusLabel={
          selected ? STATUS_LABEL[selected.status] ?? selected.status : undefined
        }
        sections={
          selected
            ? [
                {
                  title: "Reserva",
                  rows: [
                    { label: "Solicitante", value: selected.requesterName },
                    {
                      label: "Tipo",
                      value: (
                        <StatusBadge
                          label={isResource(selected.reservationType) ? "Recurso" : "Espacio"}
                        />
                      ),
                    },
                    {
                      label: isResource(selected.reservationType) ? "Recurso" : "Espacio",
                      value: selected.targetName,
                    },
                    ...(isResource(selected.reservationType)
                      ? [{ label: "Cantidad", value: selected.quantity }]
                      : []),
                    { label: "Período", value: formatReservationRange(selected) },
                    { label: "Solicitada el", value: formatDateTime(selected.createdAt) },
                  ],
                },
                {
                  title: "Decisión",
                  rows: [
                    { label: "Decidida por", value: selected.approverName },
                    {
                      label: "Fecha de decisión",
                      value: selected.decidedAt ? formatDateTime(selected.decidedAt) : null,
                    },
                    { label: "Comentario", value: selected.comments },
                  ],
                },
              ]
            : []
        }
        actions={
          selected?.status === "Pending" ? (
            <>
              <Button variant="danger" onClick={() => openReject(selected)}>
                ✗ Rechazar
              </Button>
              <Button
                variant="contained"
                color="success"
                onClick={() => openApprove(selected)}
              >
                ✓ Aprobar
              </Button>
            </>
          ) : undefined
        }
      />

      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
