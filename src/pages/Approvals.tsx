import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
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

export default function Approvals() {
  const [approvals, setApprovals] = useState<ApprovalDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Todos");

  const snackbar = useSnackbar();

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const data = await getApprovals();
      setApprovals(Array.isArray(data) ? data : []);
    } catch {
      snackbar.show("Error al cargar las aprobaciones", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const confirmModal = useConfirmModal(snackbar.show);

  const pendientes = approvals.filter((a) => a.status === "Pendiente").length;

  const filtered = approvals.filter(
    (a) =>
      (a.requesterName.toLowerCase().includes(search.toLowerCase()) ||
        a.requestCode.toLowerCase().includes(search.toLowerCase())) &&
      (filterStatus === "Todos" || a.status === filterStatus),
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
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <MenuItem value="Todos">Estado</MenuItem>
              <MenuItem value="Pendiente">Pendiente</MenuItem>
              <MenuItem value="Aprobado">Aprobado</MenuItem>
              <MenuItem value="Rechazado">Rechazado</MenuItem>
            </Select>
          </FormControl>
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
                      {a.requestCode}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{a.requesterName}</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{a.itemName}</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {formatDate(a.startTime)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {formatTime(a.startTime)} – {formatTime(a.endTime)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={a.status} />
                    </TableCell>
                    <TableCell>
                      {a.status === "Pendiente" ? (
                        <Box sx={{ display: "flex", gap: 1 }}>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            onClick={() =>
                              confirmModal.open({
                                title: "Aprobar solicitud",
                                description: `¿Seguro que querés aprobar la solicitud ${a.requestCode} de ${a.requesterName}?`,
                                confirmLabel: "Aprobar",
                                confirmColor: "primary",
                                onConfirm: async () => {
                                  await approveApproval(a.id);
                                  await fetchApprovals();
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
                                description: `¿Seguro que querés rechazar la solicitud ${a.requestCode} de ${a.requesterName}?`,
                                confirmLabel: "Rechazar",
                                confirmColor: "error",
                                onConfirm: async () => {
                                  await rejectApproval(a.id);
                                  await fetchApprovals();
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
