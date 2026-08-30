import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  InputAdornment,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import { useSnackbar } from "../hooks/useSnackbar";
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

export default function Approvals() {
  const [rows, setRows] = useState<ApprovalDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const snackbar = useSnackbar();

  const { show } = snackbar;

  // `reloadKey` permite re-disparar la carga desde los handlers sin llamar a
  // setState de forma síncrona dentro del efecto.
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await getApprovals({
          status: "Pending",
          page,
          pageSize: PAGE_SIZE,
        });
        if (ignore) return;
        // Si la página quedó vacía tras decidir la última solicitud, retrocedemos una.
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
  }, [page, reloadKey, show]);

  const confirmModal = useConfirmModal(snackbar.show);

  const pendientes = totalCount;

  const filtered = rows.filter(
    (r) =>
      (r.requesterName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (r.targetName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      String(r.id).includes(search),
  );

  return (
    <AdminLayout>
      <PageHeader
        title="Aprobaciones"
        subtitle={`${pendientes} solicitud${pendientes !== 1 ? "es" : ""} pendiente${pendientes !== 1 ? "s" : ""} de revisión`}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        {pendientes > 0 && (
          <Alert severity="warning" sx={{ mb: 2, fontSize: 13 }}>
            Tenés {pendientes} solicitud{pendientes !== 1 ? "es" : ""} pendiente{pendientes !== 1 ? "s" : ""} que requieren tu atención.
          </Alert>
        )}

        <Paper
          elevation={0}
          sx={{
            border: "1px solid #E5E7EB",
            p: 2,
            mb: 2,
            display: "flex",
            flexWrap: { xs: "wrap", sm: "nowrap" },
            gap: 2,
            alignItems: "center",
          }}
        >
          <TextField
            size="small"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: 1, minWidth: { xs: "100%", sm: 0 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 16, color: "#9CA3AF" }} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Paper>

        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ border: "1px solid #E5E7EB", overflowX: "auto" }}
        >
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "#F9FAFB" }}>
                {[
                  "# Solicitud",
                  "Solicitante",
                  "Espacio / Recurso",
                  "Fecha",
                  "Horario",
                  "Estado",
                  "Acciones",
                ].map((col) => (
                  <TableCell
                    key={col}
                    sx={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#374151",
                      py: 2,
                    }}
                  >
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton variant="text" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Typography
                      sx={{
                        textAlign: "center",
                        py: 4,
                        color: "#9CA3AF",
                        fontSize: 14,
                      }}
                    >
                      No se encontraron solicitudes
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((a) => (
                  <TableRow key={a.id} sx={{ "&:last-child td": { border: 0 } }}>
                    <TableCell sx={{ fontSize: 13, fontWeight: 500 }}>
                      APR-{String(a.id).padStart(3, "0")}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {a.requesterName ?? "—"}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {a.targetName ?? "—"}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {isResource(a.reservationType)
                        ? `${formatDate(a.startTime)} – ${formatDate(a.endTime)}`
                        : formatDate(a.startTime)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {isResource(a.reservationType) ? (
                        <Typography sx={{ fontSize: 13, color: "#9CA3AF" }}>
                          —
                        </Typography>
                      ) : (
                        `${formatTime(a.startTime)} – ${formatTime(a.endTime)}`
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={STATUS_LABEL[a.status] ?? a.status} />
                    </TableCell>
                    <TableCell>
                      {a.status === "Pending" ? (
                        <Box sx={{ display: "flex", gap: 1 }}>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            onClick={() =>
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
                                  reload();
                                },
                                successMessage: "Solicitud aprobada",
                                errorMessage: "Error al aprobar la solicitud",
                              })
                            }
                            sx={{ fontSize: 12, py: 1 }}
                          >
                            ✓ Aprobar
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            onClick={() =>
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
                                  reload();
                                },
                                successMessage: "Solicitud rechazada",
                                errorMessage: "Error al rechazar la solicitud",
                              })
                            }
                            sx={{ fontSize: 12, py: 1 }}
                          >
                            ✗ Rechazar
                          </Button>
                        </Box>
                      ) : (
                        <Typography sx={{ fontSize: 13, color: "#9CA3AF" }}>
                          —
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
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

      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
