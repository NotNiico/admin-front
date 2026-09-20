import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
  MenuItem,
  Paper,
  Select,
  Stack,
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

import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import FilterBar from "../components/FilterBar";
import TableState from "../components/TableState";
import TableProgressBar from "../components/TableProgressBar";
import { useSnackbar } from "../hooks/useSnackbar";
import { MIN_PROGRESS_MS, useFilteredTable } from "../hooks/useFilteredTable";
import { matchesSearch } from "../utils/textMatching";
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

const COLUMNS = ["Espacio", "Período", "Precio", "Moneda", "Estado", "Acciones"];

export default function Rates() {
  const [rates, setRates] = useState<CoworkingRateDto[]>([]);
  const [coworkingSpaces, setCoworkingSpaces] = useState<SpaceDto[]>([]);
  const [loading, setLoading] = useState(true);

  const { search, setSearch, isFiltered, clearFilters, setPage, paginate } = useFilteredTable({
    pageSize: PAGE_SIZE,
  });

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
  const [fetching, setFetching] = useState(false);
  const refreshing = fetching && !loading;
  const fetchData = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setFetching(true);
      const startedAt = Date.now();
      try {
        const [ratesData, spacesData] = await Promise.all([getCoworkingRates(), getSpaces()]);
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        setRates(ratesData);
        setCoworkingSpaces(spacesData.filter((s) => s.isCoworking && s.isActive));
      } catch {
        if (!ignore) show("Error al cargar las tarifas", "error");
      } finally {
        if (!ignore) {
          setLoading(false);
          setFetching(false);
        }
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

  const filtered = rates.filter((r) => matchesSearch(search, r.spaceName, r.period));

  const { page: currentPage, rows: paginated } = paginate(filtered);

  return (
    <AdminLayout>
      <PageHeader
        title="Tarifas"
        subtitle="Gestioná los precios de los espacios de coworking"
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          placeholder="Buscar por espacio o período..."
          onReload={fetchData}
          reloading={loading}
          action={{ label: "+ Nueva Tarifa", onClick: openCreate }}
        />

        <TableContainer
          component={Paper}
          sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                {COLUMNS.map((col) => (
                  <TableCell key={col}>{col}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              <TableProgressBar columns={COLUMNS.length} active={refreshing} />
              <TableState
                loading={loading}
                isEmpty={filtered.length === 0}
                columns={COLUMNS.length}
                emptyMessage="Todavía no hay tarifas configuradas"
                isFiltered={isFiltered}
                onClearFilters={clearFilters}
              >
                {paginated.map((rate) => (
                  <TableRow key={rate.id}>
                    <TableCell>{rate.spaceName}</TableCell>
                    <TableCell>{rate.period}</TableCell>
                    <TableCell>${rate.price.toLocaleString("es-AR")}</TableCell>
                    <TableCell>{rate.currency}</TableCell>
                    <TableCell>
                      <StatusBadge label={rate.isActive ? "Activo" : "Inactivo"} />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <Button variant="outlined" onClick={() => openEdit(rate)}>
                          Editar
                        </Button>
                        <Button
                          variant="danger"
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
                        >
                          Eliminar
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableState>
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
        <DialogTitle>Nueva Tarifa</DialogTitle>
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
                <FormHelperText>{cErrors.spaceId}</FormHelperText>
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
                <FormHelperText>{cErrors.period}</FormHelperText>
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
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)} disabled={cSaving}>
            Cancelar
          </Button>
          <Button variant="contained" loading={cSaving} onClick={handleCreate}>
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
        <DialogTitle>Editar Tarifa — {editTarget?.spaceName}</DialogTitle>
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
                <FormHelperText>{eErrors.period}</FormHelperText>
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
              label={<Typography variant="body2">Activa</Typography>}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} disabled={eSaving}>
            Cancelar
          </Button>
          <Button variant="contained" loading={eSaving} onClick={handleEdit}>
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
