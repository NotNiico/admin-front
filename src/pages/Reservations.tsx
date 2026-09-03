import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  FormControl,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import FilterBar from "../components/FilterBar";
import TableState from "../components/TableState";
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

const COLUMNS = [
  "Usuario",
  "Tipo",
  "Espacio / Recurso",
  "Fecha",
  "Horario",
  "Estado",
  "Acciones",
];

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
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          placeholder="Buscar en esta página..."
        >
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
                isEmpty={filtered.length === 0}
                columns={COLUMNS.length}
                emptyMessage="No se encontraron reservas"
              >
                {filtered.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.userFullName}</TableCell>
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
                      <StatusBadge label={STATUS_LABEL[r.status] ?? r.status} />
                    </TableCell>
                    <TableCell>
                      {CANCELLABLE.includes(r.status) ? (
                        <Button
                          variant="danger"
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
                        >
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

      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
