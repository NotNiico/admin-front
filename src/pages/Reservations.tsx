import { useEffect, useState } from "react";
import {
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
  cancelReservation,
  getReservations,
  type ReservationDto
} from "../services/reservationEndpoints";

const TYPE_LABEL: Record<string, string> = {
  Space: "Espacio",
  Resource: "Recurso",
};

const STATUS_LABEL: Record<string, string> = {
  Pending: "Pendiente",
  Confirmed: "Confirmado",
  Cancelled: "Cancelado",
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

const CANCELLABLE = ["Pending", "Confirmed"];

const isResource = (type: string) => type === "Resource";

export default function Reservations() {
  const [reservations, setReservations] = useState<ReservationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("Todos");
  const [filterStatus, setFilterStatus] = useState("Todos");

  const snackbar = useSnackbar();

  const fetchReservations = async () => {
    setLoading(true);
    try {
      setReservations(await getReservations());
    } catch {
      snackbar.show("Error al cargar las reservas", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const confirmModal = useConfirmModal(snackbar.show);

  const filtered = reservations.filter(
    (r) =>
      (r.userFullName.toLowerCase().includes(search.toLowerCase()) ||
        r.targetName.toLowerCase().includes(search.toLowerCase())) &&
      (filterType === "Todos" || r.type === filterType) &&
      (filterStatus === "Todos" || r.status === filterStatus),
  );

  return (
    <AdminLayout>
      <PageHeader
        title="Reservas"
        subtitle="Todas las reservas de la organización"
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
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
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <MenuItem value="Todos">Tipo</MenuItem>
              <MenuItem value="Space">Espacio</MenuItem>
              <MenuItem value="Resource">Recurso</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <MenuItem value="Todos">Estado</MenuItem>
              <MenuItem value="Pending">Pendiente</MenuItem>
              <MenuItem value="Confirmed">Confirmado</MenuItem>
              <MenuItem value="Cancelled">Cancelado</MenuItem>
              <MenuItem value="Rejected">Rechazado</MenuItem>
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
                  "Usuario",
                  "Tipo",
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
                      No se encontraron reservas
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.id} sx={{ "&:last-child td": { border: 0 } }}>
                    <TableCell sx={{ fontSize: 13 }}>{r.userFullName}</TableCell>
                    <TableCell>
                      <StatusBadge label={TYPE_LABEL[r.type] ?? r.type} />
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{r.targetName}</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {isResource(r.type)
                        ? `${formatDate(r.startTime)} – ${formatDate(r.endTime)}`
                        : formatDate(r.startTime)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      {isResource(r.type) ? (
                        <Typography sx={{ fontSize: 13, color: "#9CA3AF" }}>
                          —
                        </Typography>
                      ) : (
                        `${formatTime(r.startTime)} – ${formatTime(r.endTime)}`
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={STATUS_LABEL[r.status] ?? r.status} />
                    </TableCell>
                    <TableCell>
                      {CANCELLABLE.includes(r.status) ? (
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={() =>
                            confirmModal.open({
                              title: "Cancelar reserva",
                              description: `¿Seguro que querés cancelar la reserva de ${r.userFullName} para "${r.targetName}"?`,
                              confirmLabel: "Cancelar reserva",
                              onConfirm: async () => {
                                await cancelReservation(r.id);
                                await fetchReservations();
                              },
                              successMessage: "Reserva cancelada",
                              errorMessage: "Error al cancelar la reserva",
                            })
                          }
                          sx={{ fontSize: 12, py: 1 }}
                        >
                          Cancelar
                        </Button>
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
