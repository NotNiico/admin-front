import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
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
  Typography,
} from "@mui/material";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import DetailDrawer from "../components/DetailDrawer";
import FilterBar from "../components/FilterBar";
import FilterSelect from "../components/FilterSelect";
import RateSimulator from "../components/RateSimulator";
import TableState from "../components/TableState";
import TableProgressBar from "../components/TableProgressBar";
import { useSnackbar } from "../hooks/useSnackbar";
import { useFreshUser } from "../hooks/useFreshUser";
import { MIN_PROGRESS_MS, useFilteredTable } from "../hooks/useFilteredTable";
import { useFormModal, type FieldDef } from "../hooks/useFormModal";
import { useConfirmModal } from "../hooks/useConfirmModal";
import { matchesSearch } from "../utils/textMatching";
import CoworkingDisabledAlert from "../components/CoworkingDisabledAlert";
import { DAY_NAMES, formatDuration, sortByWeekOrder, summarize } from "../utils/businessHours";
import { formatPesos, priceLine, publishStatus, rateHints } from "../utils/coworkingRates";
import {
  deleteSpaceRate,
  getSpaceRates,
  upsertSpaceRate,
  type SpaceRateDto,
} from "../services/coworkingRatesEndpoints";
import { parseWholePesos, wholePesosError } from "../utils/subscriptions";

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: "Publicado", label: "Publicado" },
  { value: "Sin tarifa", label: "Sin tarifa" },
  { value: "Coworking deshabilitado", label: "Coworking deshabilitado" },
];

const COLUMNS = ["Espacio", "Horario", "Por hora", "Por día", "Estado", "Acciones"];

const RATE_FIELDS: FieldDef[] = [
  {
    type: "custom",
    name: "spaceName",
    defaultValue: "",
    render: (value) => (
      <Typography variant="body2" color="text.secondary">
        Espacio: <strong>{value}</strong>
      </Typography>
    ),
  },
  {
    type: "row",
    label: "Precios en pesos, sin centavos",
    fields: [
      { type: "text", name: "hourlyPrice", label: "Por hora", required: true },
      { type: "text", name: "dailyPrice", label: "Por día (vacío = sin tope)" },
    ],
  },
];

const Dash = () => (
  <Typography variant="body2" color="text.disabled" component="span">
    —
  </Typography>
);

export default function Rates() {
  const { user } = useFreshUser();
  const coworkingEnabled = Boolean(user?.organizationCoworkingEnabled);
  const [rows, setRows] = useState<SpaceRateDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { search, setSearch, filters, setFilter, isFiltered, clearFilters, setPage, paginate } =
    useFilteredTable({ pageSize: PAGE_SIZE, filters: { status: "" } });

  const snackbar = useSnackbar();
  const { show } = snackbar;

  const [reloadKey, setReloadKey] = useState(0);
  const [fetching, setFetching] = useState(false);
  const refreshing = fetching && !loading;
  const fetchRates = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setFetching(true);
      const startedAt = Date.now();
      try {
        const data = await getSpaceRates();
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        setRows(data);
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

  const formModal = useFormModal<SpaceRateDto>({
    fields: RATE_FIELDS,
    createTitle: "Tarifa",
    editTitle: "Tarifa del espacio",
    onSubmit: async (values, _mode, original) => {
      await upsertSpaceRate(original!.spaceId, {
        hourlyPrice: parseWholePesos(values.hourlyPrice) ?? 0,
        dailyPrice: parseWholePesos(values.dailyPrice) || null,
      });
      await fetchRates();
    },
    onFeedback: snackbar.show,
    successMessages: { edit: "Tarifa guardada" },
    errorMessages: { edit: "Error al guardar la tarifa" },
    validate: (values) => {
      const errors: Record<string, string> = {};
      const hourly = wholePesosError(values.hourlyPrice, true) ?? (parseWholePesos(values.hourlyPrice) === 0 ? "Tiene que ser mayor a cero" : undefined);
      if (hourly) errors.hourlyPrice = hourly;
      const daily = wholePesosError(values.dailyPrice, false);
      if (daily) errors.dailyPrice = daily;
      return errors;
    },
  });

  const confirmModal = useConfirmModal(snackbar.show);

  const openEditor = (s: SpaceRateDto) =>
    formModal.open(
      {
        spaceName: s.spaceName,
        hourlyPrice: s.hourlyPrice === null ? "" : String(s.hourlyPrice),
        dailyPrice: s.dailyPrice === null ? "" : String(s.dailyPrice),
      },
      s,
    );

  const askRemove = (s: SpaceRateDto) =>
    confirmModal.open({
      title: "Quitar tarifa",
      description: `"${s.spaceName}" va a dejar de publicarse en coworking hasta que cargues un precio nuevo.`,
      confirmLabel: "Quitar",
      onConfirm: async () => {
        await deleteSpaceRate(s.spaceId);
        await fetchRates();
      },
      successMessage: "Tarifa quitada",
      errorMessage: "Error al quitar la tarifa",
    });

  const filtered = rows.filter(
    (s) =>
      matchesSearch(search, s.spaceName) &&
      (!filters.status || publishStatus(s) === filters.status),
  );

  const { page: currentPage, rows: paginated } = paginate(filtered);

  const selected = rows.find((s) => s.spaceId === selectedId) ?? null;
  const selectedHints = selected ? rateHints(selected) : [];
  if (!coworkingEnabled) {
    return (
      <AdminLayout>
        <PageHeader
          title="Tarifas"
          subtitle="Precios por hora y por día de los espacios publicados en coworking"
        />
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <CoworkingDisabledAlert />
        </Box>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <PageHeader
        title="Tarifas"
        subtitle="Precios por hora y por día de los espacios publicados en coworking"
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          placeholder="Buscar por espacio..."
          onReload={fetchRates}
          reloading={loading}
        >
          <FilterSelect
            label="Estado"
            value={filters.status}
            onChange={setFilter("status")}
            options={STATUS_OPTIONS}
            minWidth={200}
          />
        </FilterBar>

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
                emptyMessage="No hay espacios habilitados para coworking. Marcá «Es coworking» en Espacios."
                isFiltered={isFiltered}
                onClearFilters={clearFilters}
              >
                {paginated.map((s) => {
                  const hints = rateHints(s);
                  return (
                    <TableRow
                      key={s.spaceId}
                      hover
                      onClick={() => setSelectedId(s.spaceId)}
                      sx={{ cursor: "pointer" }}
                    >
                      <TableCell>{s.spaceName}</TableCell>
                      <TableCell>
                        <Typography variant="metaText" color="text.secondary">
                          {summarize(s.businessHours)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {s.hourlyPrice === null ? <Dash /> : formatPesos(s.hourlyPrice)}
                      </TableCell>
                      <TableCell>
                        {s.dailyPrice === null ? (
                          <Dash />
                        ) : (
                          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                            <span>{formatPesos(s.dailyPrice)}</span>
                            {hints.length > 0 && (
                              <Tooltip title={hints.join(" ")}>
                                <WarningAmberRoundedIcon
                                  sx={{ fontSize: 16, color: "warning.main" }}
                                />
                              </Tooltip>
                            )}
                          </Stack>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge label={publishStatus(s)} />
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Stack direction="row" spacing={1}>
                          <Button variant="outlined" onClick={() => openEditor(s)}>
                            {s.hourlyPrice === null ? "Cargar tarifa" : "Editar"}
                          </Button>
                          {s.hourlyPrice !== null && (
                            <Button variant="danger" onClick={() => askRemove(s)}>
                              Quitar
                            </Button>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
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

      <DetailDrawer
        open={selected !== null}
        onClose={() => setSelectedId(null)}
        title={selected?.spaceName ?? ""}
        subtitle={
          selected
            ? `Reservas de ${formatDuration(selected.minDurationMinutes)} a ${formatDuration(selected.maxDurationMinutes)}`
            : undefined
        }
        statusLabel={selected ? publishStatus(selected) : undefined}
        sections={
          selected
            ? [
                {
                  title: "Precios",
                  rows: [
                    {
                      label: "Por hora",
                      value: selected.hourlyPrice === null ? null : formatPesos(selected.hourlyPrice),
                    },
                    {
                      label: "Por día",
                      value: selected.dailyPrice === null ? null : formatPesos(selected.dailyPrice),
                    },
                    { label: "Cómo lo ve el cliente", value: priceLine(selected) },
                    {
                      label: "Última modificación",
                      value: selected.updatedAt
                        ? new Date(selected.updatedAt).toLocaleString("es-AR", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })
                        : null,
                    },
                  ],
                },
                {
                  title: "Horario",
                  rows: sortByWeekOrder(selected.businessHours).map((h) => ({
                    label: DAY_NAMES[h.dayOfWeek],
                    value: h.isOpen ? (
                      `${h.openTime} a ${h.closeTime}`
                    ) : (
                      <Typography variant="body2" color="text.disabled">
                        Cerrado
                      </Typography>
                    ),
                  })),
                },
              ]
            : []
        }
        actions={
          selected && (
            <>
              {selected.hourlyPrice !== null && (
                <Button variant="danger" onClick={() => askRemove(selected)}>
                  Quitar tarifa
                </Button>
              )}
              <Button variant="contained" onClick={() => openEditor(selected)}>
                {selected.hourlyPrice === null ? "Cargar tarifa" : "Editar tarifa"}
              </Button>
            </>
          )
        }
      >
        {selectedHints.map((hint) => (
          <Alert key={hint} severity="warning" sx={{ mb: 3 }}>
            {hint}
          </Alert>
        ))}
        {selected && selected.hourlyPrice !== null && (
          <RateSimulator key={selected.spaceId} space={selected} />
        )}
      </DetailDrawer>

      {formModal.Modal}
      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
