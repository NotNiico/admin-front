import { useCallback, useEffect, useState } from "react";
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

const PAGE_SIZE = 10;

const isResource = (type: string) => type === "Resource";

export default function Reservations() {
  const [reservations, setReservations] = useState<ReservationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("Todos");
  const [filterStatus, setFilterStatus] = useState("Todos");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const snackbar = useSnackbar();

  const { show } = snackbar;

  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // El estado y el tipo los filtra el backend (así el filtro aplica sobre todas
  // las reservas, no solo sobre la página cargada).
  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await getReservations({
          page,
          pageSize: PAGE_SIZE,
          status: filterStatus === "Todos" ? undefined : filterStatus,
          type: filterType === "Todos" ? undefined : filterType,
        });

        if (ignore) return;

        if (data.items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }

        setReservations(data.items);
        setTotalCount(data.totalCount);
      } catch {
        if (!ignore) show("Error al cargar las reservas", "error");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    
    return () => {
      ignore = true;
    };
  }, [page, filterStatus, filterType, reloadKey, show]);

  // Al cambiar un filtro volvemos a la primera página
  const handleFilterChange = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const confirmModal = useConfirmModal(snackbar.show);

  const filtered = reservations.filter(
    (r) =>
      r.userFullName.toLowerCase().includes(search.toLowerCase()) ||
      r.targetName.toLowerCase().includes(search.toLowerCase()),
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
            placeholder="Buscar en esta página..."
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
              onChange={(e) => handleFilterChange(setFilterType)(e.target.value)}
            >
              <MenuItem value="Todos">Tipo</MenuItem>
              <MenuItem value="Space">Espacio</MenuItem>
              <MenuItem value="Resource">Recurso</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              value={filterStatus}
              onChange={(e) => handleFilterChange(setFilterStatus)(e.target.value)}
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
                                reload();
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
