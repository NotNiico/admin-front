import { useCallback, useEffect, useState } from "react";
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
  TableHead,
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
import DetailDrawer from "../components/DetailDrawer";
import { usePendingApprovals } from "../context/pendingApprovals";
import { useSnackbar } from "../hooks/useSnackbar";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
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

const COLUMNS = [
  "# Solicitud",
  "Solicitante",
  "Espacio / Recurso",
  "Fecha",
  "Horario",
  "Estado",
  "Acciones",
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
  const [rows, setRows] = useState<ApprovalDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Pending");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selected, setSelected] = useState<ApprovalDto | null>(null);

  const snackbar = useSnackbar();
  const { count: pendientes, refresh: refreshPendingBadge } = usePendingApprovals();

  const { show } = snackbar;

  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const debouncedSearch = useDebouncedValue(search);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await getApprovals({
          status: filterStatus === "Todas" ? undefined : filterStatus,
          search: debouncedSearch.trim() || undefined,
          page,
          pageSize: PAGE_SIZE,
        });
        if (ignore) return;
        if (data.items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setRows(data.items);
        setTotalCount(data.totalCount);
      } catch {
        if (!ignore) show("Error al cargar las aprobaciones", "error");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [page, filterStatus, debouncedSearch, reloadKey, show]);

  const confirmModal = useConfirmModal(snackbar.show);

  const resetPage = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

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
        title="Aprobaciones"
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
          onSearchChange={resetPage(setSearch)}
          placeholder="Buscar por solicitante, espacio o n° de solicitud..."
        >
          <FilterSelect
            label="Estado"
            value={filterStatus}
            onChange={resetPage(setFilterStatus)}
            options={[
              { value: "Pending", label: "Pendientes" },
              { value: "Approved", label: "Aprobadas" },
              { value: "Rejected", label: "Rechazadas" },
            ]}
            allValue="Todas"
            allLabel="Todas"
            minWidth={160}
          />
        </FilterBar>

        <TableContainer component={Paper}>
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
                isEmpty={rows.length === 0}
                columns={COLUMNS.length}
                emptyMessage="No se encontraron solicitudes"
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
