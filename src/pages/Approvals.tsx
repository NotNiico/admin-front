import { useEffect, useState } from "react";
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
import { getReservations, type ReservationDto } from "../services/reservationEndpoints";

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

type ApprovalRow = ApprovalDto & { reservation: ReservationDto | null };

export default function Approvals() {
  const [rows, setRows] = useState<ApprovalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const snackbar = useSnackbar();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [approvals, reservations] = await Promise.all([
        getApprovals(),
        getReservations(),
      ]);
      const reservationMap = new Map(reservations.map((r) => [r.id, r]));
      setRows(
        approvals.map((a) => ({
          ...a,
          reservation: reservationMap.get(a.reservationId) ?? null,
        })),
      );
    } catch {
      snackbar.show("Error al cargar las aprobaciones", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const confirmModal = useConfirmModal(snackbar.show);

  const pendientes = rows.filter((r) => r.status === "Pending").length;

  const filtered = rows.filter(
    (r) =>
      r.status === "Pending" &&
      (r.reservation?.userFullName.toLowerCase().includes(search.toLowerCase()) ||
        r.reservation?.targetName.toLowerCase().includes(search.toLowerCase()) ||
        String(r.id).includes(search)),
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
                      {a.reservation?.userFullName ?? "—"}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {a.reservation?.targetName ?? "—"}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {a.reservation
                        ? isResource(a.reservation.type)
                          ? `${formatDate(a.reservation.startTime)} – ${formatDate(a.reservation.endTime)}`
                          : formatDate(a.reservation.startTime)
                        : "—"}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {a.reservation && !isResource(a.reservation.type) ? (
                        `${formatTime(a.reservation.startTime)} – ${formatTime(a.reservation.endTime)}`
                      ) : (
                        <Typography sx={{ fontSize: 13, color: "#9CA3AF" }}>
                          —
                        </Typography>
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
                                description: `¿Seguro que querés aprobar la solicitud de ${a.reservation?.userFullName ?? "este usuario"} para "${a.reservation?.targetName ?? "este espacio"}"?`,
                                confirmLabel: "Aprobar",
                                confirmColor: "primary",
                                onConfirm: async () => {
                                  await approveApproval(a.id);
                                  await fetchData();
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
                                description: `¿Seguro que querés rechazar la solicitud de ${a.reservation?.userFullName ?? "este usuario"} para "${a.reservation?.targetName ?? "este espacio"}"?`,
                                confirmLabel: "Rechazar",
                                confirmColor: "error",
                                onConfirm: async () => {
                                  await rejectApproval(a.id);
                                  await fetchData();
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
        </TableContainer>
      </Box>

      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
