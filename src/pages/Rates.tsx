import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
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
  createCoworkingRate,
  deleteCoworkingRate,
  getCoworkingRates,
  updateCoworkingRate,
  type CoworkingRateDto
} from "../services/coworkingRatesEndpoints";
import { getSpaces, type SpaceDto } from "../services/spaceEndpoints";

const VALID_PERIODS = ["Hora", "Día", "Semana", "Mes"];

const PAGE_SIZE = 10;

export default function Rates() {
  const [rates, setRates] = useState<CoworkingRateDto[]>([]);
  const [coworkingSpaces, setCoworkingSpaces] = useState<SpaceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [cSpaceId, setCSpaceId] = useState<number | "">("");
  const [cPeriod, setCPeriod] = useState("");
  const [cPrice, setCPrice] = useState("");
  const [cCurrency, setCCurrency] = useState("ARS");
  const [cSaving, setCSaving] = useState(false);
  const [cErrors, setCErrors] = useState<Record<string, string>>({});

  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CoworkingRateDto | null>(null);
  const [ePeriod, setEPeriod] = useState("");
  const [ePrice, setEPrice] = useState("");
  const [eCurrency, setECurrency] = useState("ARS");
  const [eIsActive, setEIsActive] = useState(true);
  const [eSaving, setESaving] = useState(false);
  const [eErrors, setEErrors] = useState<Record<string, string>>({});

  const snackbar = useSnackbar();
  const confirmModal = useConfirmModal(snackbar.show);

  const { show } = snackbar;

  const [reloadKey, setReloadKey] = useState(0);
  const fetchData = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const [ratesData, spacesData] = await Promise.all([getCoworkingRates(), getSpaces()]);
        if (ignore) return;
        setRates(ratesData);
        setCoworkingSpaces(spacesData.filter((s) => s.isCoworking && s.isActive));
      } catch {
        if (!ignore) show("Error al cargar las tarifas", "error");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [reloadKey, show]);

  const openCreate = () => {
    setCSpaceId("");
    setCPeriod("");
    setCPrice("");
    setCCurrency("ARS");
    setCErrors({});
    setCreateOpen(true);
  };

  const handleCreate = async () => {
    const errors: Record<string, string> = {};
    if (!cSpaceId) errors.spaceId = "Requerido";
    if (!cPeriod) errors.period = "Requerido";
    const priceNum = parseFloat(cPrice);
    if (!cPrice || isNaN(priceNum) || priceNum <= 0) errors.price = "Debe ser mayor a 0";
    if (!cCurrency.trim()) errors.currency = "Requerido";
    if (Object.keys(errors).length > 0) {
      setCErrors(errors);
      return;
    }
    setCSaving(true);
    try {
      await createCoworkingRate({
        spaceId: Number(cSpaceId),
        period: cPeriod,
        price: priceNum,
        currency: cCurrency.trim()
      });
      snackbar.show("Tarifa creada correctamente", "success");
      setCreateOpen(false);
      await fetchData();
    } catch {
      snackbar.show("Error al crear la tarifa", "error");
    } finally {
      setCSaving(false);
    }
  };

  const openEdit = (rate: CoworkingRateDto) => {
    setEditTarget(rate);
    setEPeriod(rate.period);
    setEPrice(String(rate.price));
    setECurrency(rate.currency);
    setEIsActive(rate.isActive);
    setEErrors({});
    setEditOpen(true);
  };

  const handleEdit = async () => {
    const errors: Record<string, string> = {};
    if (!ePeriod) errors.period = "Requerido";
    const priceNum = parseFloat(ePrice);
    if (!ePrice || isNaN(priceNum) || priceNum <= 0) errors.price = "Debe ser mayor a 0";
    if (!eCurrency.trim()) errors.currency = "Requerido";
    if (Object.keys(errors).length > 0) {
      setEErrors(errors);
      return;
    }
    setESaving(true);
    try {
      await updateCoworkingRate(editTarget!.id, {
        period: ePeriod,
        price: priceNum,
        currency: eCurrency.trim(),
        isActive: eIsActive
      });
      snackbar.show("Tarifa actualizada correctamente", "success");
      setEditOpen(false);
      await fetchData();
    } catch {
      snackbar.show("Error al actualizar la tarifa", "error");
    } finally {
      setESaving(false);
    }
  };

  const filtered = rates.filter(
    (r) =>
      r.spaceName.toLowerCase().includes(search.toLowerCase()) ||
      r.period.toLowerCase().includes(search.toLowerCase())
  );

  // El endpoint devuelve todas las tarifas: la búsqueda aplica sobre el total
  // y la paginación es solo de presentación.
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <AdminLayout>
      <PageHeader
        title="Tarifas"
        subtitle="Gestioná los precios de los espacios de coworking"
        action={{ label: "+ Nueva Tarifa", onClick: openCreate }}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <Paper
          elevation={0}
          sx={{
            border: "1px solid #E5E7EB",
            p: 2,
            mb: 2,
            display: "flex",
            alignItems: "center"
          }}
        >
          <TextField
            size="small"
            placeholder="Buscar por espacio o período..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            sx={{ flex: 1 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 16, color: "#9CA3AF" }} />
                  </InputAdornment>
                )
              }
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
                {["Espacio", "Período", "Precio", "Moneda", "Estado", "Acciones"].map((col) => (
                  <TableCell
                    key={col}
                    sx={{ fontSize: 12, fontWeight: 600, color: "#374151", py: 2 }}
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
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton variant="text" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography
                      sx={{ textAlign: "center", py: 4, color: "#9CA3AF", fontSize: 14 }}
                    >
                      No hay tarifas configuradas
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((rate) => (
                  <TableRow key={rate.id} sx={{ "&:last-child td": { border: 0 } }}>
                    <TableCell sx={{ fontSize: 13 }}>{rate.spaceName}</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{rate.period}</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      ${rate.price.toLocaleString("es-AR")}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{rate.currency}</TableCell>
                    <TableCell>
                      <StatusBadge label={rate.isActive ? "Activo" : "Inactivo"} />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => openEdit(rate)}
                          sx={{ fontSize: 12, py: 1 }}
                        >
                          Editar
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={() =>
                            confirmModal.open({
                              title: "Eliminar tarifa",
                              description: `¿Seguro que querés eliminar la tarifa "${rate.period}" para "${rate.spaceName}"?`,
                              confirmLabel: "Eliminar",
                              onConfirm: async () => {
                                await deleteCoworkingRate(rate.id);
                                await fetchData();
                              },
                              successMessage: "Tarifa eliminada",
                              errorMessage: "Error al eliminar la tarifa"
                            })
                          }
                          sx={{ fontSize: 12, py: 1 }}
                        >
                          Eliminar
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={filtered.length}
            page={currentPage - 1}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            onPageChange={(_, newPage) => setPage(newPage + 1)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          />
        </TableContainer>
      </Box>

      {/* Create Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => !cSaving && setCreateOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontSize: 15, fontWeight: 600 }}>Nueva Tarifa</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <FormControl size="small" fullWidth error={!!cErrors.spaceId}>
              <Select
                value={cSpaceId}
                onChange={(e) => setCSpaceId(Number(e.target.value))}
                displayEmpty
              >
                <MenuItem value="" disabled>Seleccioná un espacio</MenuItem>
                {coworkingSpaces.map((s) => (
                  <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
                ))}
              </Select>
              {cErrors.spaceId && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {cErrors.spaceId}
                </Typography>
              )}
            </FormControl>
            <FormControl size="small" fullWidth error={!!cErrors.period}>
              <Select
                value={cPeriod}
                onChange={(e) => setCPeriod(e.target.value)}
                displayEmpty
              >
                <MenuItem value="" disabled>Seleccioná un período</MenuItem>
                {VALID_PERIODS.map((p) => (
                  <MenuItem key={p} value={p}>{p}</MenuItem>
                ))}
              </Select>
              {cErrors.period && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {cErrors.period}
                </Typography>
              )}
            </FormControl>
            <TextField
              label="Precio"
              type="number"
              size="small"
              fullWidth
              value={cPrice}
              onChange={(e) => setCPrice(e.target.value)}
              error={!!cErrors.price}
              helperText={cErrors.price}
              slotProps={{ htmlInput: { min: 0 } }}
            />
            <TextField
              label="Moneda"
              size="small"
              fullWidth
              value={cCurrency}
              onChange={(e) => setCCurrency(e.target.value)}
              error={!!cErrors.currency}
              helperText={cErrors.currency}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setCreateOpen(false)} disabled={cSaving}>
            Cancelar
          </Button>
          <Button
            size="small"
            variant="contained"
            disabled={cSaving}
            onClick={handleCreate}
            startIcon={cSaving ? <CircularProgress size={14} /> : null}
          >
            Crear
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => !eSaving && setEditOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontSize: 15, fontWeight: 600 }}>
          Editar Tarifa — {editTarget?.spaceName}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <FormControl size="small" fullWidth error={!!eErrors.period}>
              <Select
                value={ePeriod}
                onChange={(e) => setEPeriod(e.target.value)}
                displayEmpty
              >
                {VALID_PERIODS.map((p) => (
                  <MenuItem key={p} value={p}>{p}</MenuItem>
                ))}
              </Select>
              {eErrors.period && (
                <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                  {eErrors.period}
                </Typography>
              )}
            </FormControl>
            <TextField
              label="Precio"
              type="number"
              size="small"
              fullWidth
              value={ePrice}
              onChange={(e) => setEPrice(e.target.value)}
              error={!!eErrors.price}
              helperText={eErrors.price}
              slotProps={{ htmlInput: { min: 0 } }}
            />
            <TextField
              label="Moneda"
              size="small"
              fullWidth
              value={eCurrency}
              onChange={(e) => setECurrency(e.target.value)}
              error={!!eErrors.currency}
              helperText={eErrors.currency}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={eIsActive}
                  onChange={(e) => setEIsActive(e.target.checked)}
                  size="small"
                />
              }
              label={<Typography sx={{ fontSize: 13 }}>Activa</Typography>}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setEditOpen(false)} disabled={eSaving}>
            Cancelar
          </Button>
          <Button
            size="small"
            variant="contained"
            disabled={eSaving}
            onClick={handleEdit}
            startIcon={eSaving ? <CircularProgress size={14} /> : null}
          >
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
