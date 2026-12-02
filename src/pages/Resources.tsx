import { useCallback, useEffect, useState } from "react";
import {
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
} from "@mui/material";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import DetailDrawer from "../components/DetailDrawer";
import ResourceImageManager from "../components/ResourceImageManager";
import FilterBar from "../components/FilterBar";
import FilterSelect from "../components/FilterSelect";
import TableState from "../components/TableState";
import TableProgressBar from "../components/TableProgressBar";
import EntityThumb from "../components/EntityThumb";
import { useSnackbar } from "../hooks/useSnackbar";
import { MIN_PROGRESS_MS, useFilteredTable } from "../hooks/useFilteredTable";
import { matchesSearch } from "../utils/textMatching";
import { useFormModal, type FormValues } from "../hooks/useFormModal";
import { useConfirmModal } from "../hooks/useConfirmModal";
import BusinessHoursField from "../components/BusinessHoursField";
import {
  DAY_OPTIONS,
  DEFAULT_MAX_DAYS,
  DEFAULT_MAX_DURATION,
  DEFAULT_MIN_DAYS,
  DEFAULT_MIN_DURATION,
  DURATION_OPTIONS,
  defaultBusinessHours,
  formatDays,
  formatDuration,
  longestOpenWindowMinutes,
  validateBusinessHours,
  validateDayLimits,
  validateDurationLimits,
} from "../utils/businessHours";
import type { BusinessHoursDto } from "../services/spaceEndpoints";
import {
  createResource,
  deleteResource,
  getResourceRemoval,
  getResources,
  removeResource,
  updateResource,
  type BookingMode,
  type ResourceBody,
  type ResourceDto
} from "../services/resourceEndpoints";
import { serverLink, serverMessage } from "../utils/apiError";

const COLUMNS = [
  { label: "", width: 64 },
  { label: "Nombre" },
  { label: "Categoría" },
  { label: "Cantidad" },
  { label: "Req. Aprobación" },
  { label: "Estado" },
  { label: "Acciones" },
];

const RESOURCE_FIELDS = [
  {
    type: "text" as const,
    name: "name",
    label: "Nombre",
    required: true,
    maxLength: 100,
  },
  {
    type: "text" as const,
    name: "category",
    label: "Categoría",
    required: true,
    maxLength: 100,
  },
  {
    type: "text" as const,
    name: "description",
    label: "Descripción",
    multiline: true,
    rows: 2,
  },
  {
    type: "number" as const,
    name: "quantity",
    label: "Cantidad",
    required: true,
    min: 1,
    max: 100000,
  },
  {
    type: "checkbox" as const,
    name: "requiresApproval",
    label: "Requiere aprobación",
  },
  {
    type: "select" as const,
    name: "bookingMode",
    label: "Cómo se reserva",
    required: true,
    options: [
      { value: "Hourly", label: "Por horas - como una sala (ej: proyector para una reunión)" },
      { value: "Daily", label: "Por días - préstamo completo (ej: notebook por un mes)" },
    ],
    defaultValue: "Hourly",
  },
  {
    type: "row" as const,
    label: "Duración de la reserva",
    hidden: (values: FormValues) => values.bookingMode !== "Hourly",
    fields: [
      {
        type: "select" as const,
        name: "minDurationMinutes",
        label: "Min.",
        required: true,
        options: DURATION_OPTIONS,
        defaultValue: DEFAULT_MIN_DURATION,
      },
      {
        type: "select" as const,
        name: "maxDurationMinutes",
        label: "Max.",
        required: true,
        options: DURATION_OPTIONS,
        defaultValue: DEFAULT_MAX_DURATION,
      },
    ],
  },
  {
    type: "row" as const,
    label: "Duración del préstamo",
    hidden: (values: FormValues) => values.bookingMode !== "Daily",
    fields: [
      {
        type: "select" as const,
        name: "minDurationDays",
        label: "Min.",
        required: true,
        options: DAY_OPTIONS,
        defaultValue: DEFAULT_MIN_DAYS,
      },
      {
        type: "select" as const,
        name: "maxDurationDays",
        label: "Max.",
        required: true,
        options: DAY_OPTIONS,
        defaultValue: DEFAULT_MAX_DAYS,
      },
    ],
  },
  {
    type: "custom" as const,
    name: "businessHours",
    label: "Disponibilidad",
    defaultValue: JSON.stringify(defaultBusinessHours()),
    render: (value: string, setValue: (next: string) => void) => (
      <BusinessHoursField value={value} onChange={setValue} />
    ),
    validate: (value: string) =>
      validateBusinessHours(JSON.parse(value) as BusinessHoursDto[]),
  },
];

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: "active", label: "Activo" },
  { value: "inactive", label: "Inactivo" },
];

export default function Resources() {
  const [resources, setResources] = useState<ResourceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const {
    search,
    setSearch,
    filters,
    setFilter,
    isFiltered,
    clearFilters,
    setPage,
    paginate,
  } = useFilteredTable({
    pageSize: PAGE_SIZE,
    filters: { status: "", category: "" },
  });

  const snackbar = useSnackbar();

  const { show } = snackbar;

  const [reloadKey, setReloadKey] = useState(0);
  const [fetching, setFetching] = useState(false);
  const refreshing = fetching && !loading;
  const fetchResources = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setFetching(true);
      const startedAt = Date.now();
      try {
        const data = await getResources(true);
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        setResources(data);
      } catch {
        if (!ignore) show("Error al cargar los recursos", "error");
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

  const formModal = useFormModal<ResourceDto>({
    fields: RESOURCE_FIELDS,
    createTitle: "Nuevo recurso",
    editTitle: "Editar recurso",
    onSubmit: async (values, mode, original) => {
      const body: ResourceBody = {
        name: String(values.name),
        category: String(values.category),
        description: String(values.description),
        quantity: Number(values.quantity),
        requiresApproval: Boolean(values.requiresApproval),
        bookingMode: String(values.bookingMode) as BookingMode,
        minDurationMinutes: Number(values.minDurationMinutes),
        maxDurationMinutes: Number(values.maxDurationMinutes),
        minDurationDays: Number(values.minDurationDays),
        maxDurationDays: Number(values.maxDurationDays),
        businessHours: JSON.parse(String(values.businessHours)) as BusinessHoursDto[],
      };
      if (mode === "create") {
        await createResource(body);
      } else {
        await updateResource(original!.id, { ...body, isActive: original!.isActive });
      }
      await fetchResources();
    },
    onFeedback: snackbar.show,
    successMessages: {
      create: "Recurso creado correctamente",
      edit: "Recurso actualizado correctamente",
    },
    errorMessages: {
      create: "Error al crear el recurso",
      edit: "Error al actualizar el recurso",
    },
    validate: (values) => {
      const errors: Record<string, string> = {};
      const hours = JSON.parse(String(values.businessHours)) as BusinessHoursDto[];

      if (values.bookingMode === "Daily") {
        const limitsError = validateDayLimits(
          Number(values.minDurationDays),
          Number(values.maxDurationDays),
        );
        if (limitsError) errors.maxDurationDays = limitsError;
        return errors;
      }

      const min = Number(values.minDurationMinutes);
      const limitsError = validateDurationLimits(min, Number(values.maxDurationMinutes));
      if (limitsError) errors.maxDurationMinutes = limitsError;

      const window = longestOpenWindowMinutes(hours);
      if (window > 0 && min > window)
        errors.minDurationMinutes =
          `Ningún día abre ${formatDuration(min)} seguidas; el día más largo abre ${formatDuration(window)}.`;

      return errors;
    },
  });

  const confirmModal = useConfirmModal(snackbar.show);

  const categories = [
    ...new Set(resources.map((r) => r.category).filter(Boolean)),
  ];

  const filtered = resources.filter(
    (r) =>
      matchesSearch(search, r.name, r.category) &&
      (!filters.category || r.category === filters.category) &&
      (!filters.status || (filters.status === "active") === r.isActive),
  );

  const { page: currentPage, rows: paginated } = paginate(filtered);

  const selected = resources.find((r) => r.id === selectedId) ?? null;

  const handleActivate = async (r: ResourceDto) => {
    try {
      await updateResource(r.id, {
        name: r.name,
        category: r.category,
        description: r.description ?? "",
        quantity: r.quantity,
        requiresApproval: r.requiresApproval,
        bookingMode: r.bookingMode,
        minDurationMinutes: r.minDurationMinutes,
        maxDurationMinutes: r.maxDurationMinutes,
        minDurationDays: r.minDurationDays,
        maxDurationDays: r.maxDurationDays,
        businessHours: r.businessHours,
        isActive: true,
      });
      snackbar.show("Recurso activado", "success");
      await fetchResources();
    } catch (err) {
      snackbar.show(serverMessage(err) ?? "Error al activar el recurso", "error", serverLink(err));
    }
  };

  const handleDeactivate = async (r: ResourceDto) => {
    let upcoming;
    try {
      upcoming = (await getResourceRemoval(r.id)).upcoming;
    } catch (err) {
      snackbar.show(serverMessage(err) ?? "Error al consultar las reservas del recurso", "error");
      return;
    }

    const kept =
      upcoming === 0
        ? ""
        : upcoming === 1
          ? " Tiene 1 reserva próxima, que se mantiene."
          : ` Tiene ${upcoming} reservas próximas, que se mantienen.`;
    confirmModal.open({
      title: "Dar de baja el recurso",
      description: `¿Seguro que querés dar de baja "${r.name}"? Deja de aceptar reservas nuevas y lo podés volver a activar cuando quieras.${kept}`,
      confirmLabel: "Dar de baja",
      onConfirm: async () => {
        await deleteResource(r.id);
        await fetchResources();
      },
      successMessage: "Recurso dado de baja",
      errorMessage: "Error al dar de baja el recurso",
    });
  };

  const handleRemove = async (r: ResourceDto) => {
    let removal;
    try {
      removal = await getResourceRemoval(r.id);
    } catch (err) {
      snackbar.show(serverMessage(err) ?? "Error al consultar si el recurso se puede eliminar", "error");
      return;
    }

    if (removal.outcome === "Blocked") {
      snackbar.show(
        removal.upcoming === 1
          ? "No se puede eliminar porque tiene 1 reserva próxima. Primero hay que cancelarla o esperar a que termine."
          : `No se puede eliminar porque tiene ${removal.upcoming} reservas próximas. Primero hay que cancelarlas o esperar a que terminen.`,
        "error",
      );
      return;
    }

    const onConfirm = async () => {
      await removeResource(r.id);
      await fetchResources();
    };

    if (removal.outcome === "Delete") {
      confirmModal.open({
        title: "Eliminar recurso",
        description: `¿Seguro que querés eliminar "${r.name}"? Se borra definitivamente y no se puede deshacer.`,
        confirmLabel: "Eliminar",
        onConfirm,
        successMessage: "Recurso eliminado",
        errorMessage: "Error al eliminar el recurso",
      });
      return;
    }

    const count = removal.reservations === 1 ? "1 reserva" : `${removal.reservations} reservas`;
    confirmModal.open({
      title: "Quitar recurso del panel",
      description: `"${r.name}" tiene ${count} en su historial, así que no se puede borrar. En su lugar se quita del panel: deja de aparecer en esta lista y no se puede volver a activar. El historial de reservas se conserva.`,
      confirmLabel: "Quitar del panel",
      onConfirm,
      successMessage: "Recurso quitado del panel",
      errorMessage: "Error al quitar el recurso del panel",
    });
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Recursos"
        subtitle="Administrá los recursos de tu organización"
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          onReload={fetchResources}
          reloading={loading}
          action={{ label: "+ Nuevo Recurso", onClick: () => formModal.open() }}
        >
          <FilterSelect
            label="Estado"
            value={filters.status}
            onChange={setFilter("status")}
            options={STATUS_OPTIONS}
            minWidth={120}
          />
          <FilterSelect
            label="Categoría"
            value={filters.category}
            onChange={setFilter("category")}
            options={categories.map((c) => ({ value: c, label: c }))}
          />
        </FilterBar>

        <TableContainer
          component={Paper}
          sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                {COLUMNS.map((col, i) => (
                  <TableCell key={col.label || i} sx={{ width: col.width }}>
                    {col.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              <TableProgressBar columns={COLUMNS.length} active={refreshing} />
              <TableState
                loading={loading}
                isEmpty={filtered.length === 0}
                columns={COLUMNS.length}
                emptyMessage="Todavía no hay recursos cargados"
                isFiltered={isFiltered}
                onClearFilters={clearFilters}
              >
                {paginated.map((r) => (
                  <TableRow
                    key={r.id}
                    hover
                    onClick={() => setSelectedId(r.id)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell>
                      <EntityThumb
                        src={r.imageUrl}
                        thumbnailSrc={r.thumbnailUrl}
                        alt={`Imagen de ${r.name}`}
                        fallback={<Inventory2RoundedIcon />}
                      />
                    </TableCell>
                    <TableCell>{r.name}</TableCell>
                    <TableCell>{r.category}</TableCell>
                    <TableCell>{r.quantity}</TableCell>
                    <TableCell>
                      <StatusBadge label={r.requiresApproval ? "Sí" : "No"} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={r.isActive ? "Activo" : "Inactivo"} />
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Stack direction="row" spacing={1}>
                        <Button
                          variant="outlined"
                          onClick={() =>
                            formModal.open(
                              {
                                name: r.name,
                                category: r.category,
                                description: r.description ?? "",
                                quantity: r.quantity,
                                requiresApproval: r.requiresApproval,
                                bookingMode: r.bookingMode,
                                minDurationMinutes: r.minDurationMinutes,
                                maxDurationMinutes: r.maxDurationMinutes,
                                minDurationDays: r.minDurationDays,
                                maxDurationDays: r.maxDurationDays,
                                businessHours: JSON.stringify(
                                  r.businessHours.length ? r.businessHours : defaultBusinessHours(),
                                ),
                              },
                              r,
                            )
                          }
                        >
                          Editar
                        </Button>
                        <Button
                          variant={r.isActive ? "danger" : "soft"}
                          color="success"
                          onClick={() =>
                            r.isActive ? handleDeactivate(r) : handleActivate(r)
                          }
                        >
                          {r.isActive ? "Dar de baja" : "Activar"}
                        </Button>
                        {!r.isActive && (
                          <Button variant="danger" onClick={() => handleRemove(r)}>
                            Eliminar
                          </Button>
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
        title={selected?.name ?? ""}
        subtitle={selected?.category}
        statusLabel={selected ? (selected.isActive ? "Activo" : "Inactivo") : undefined}
        media={
          selected && (
            <ResourceImageManager
              resourceId={selected.id}
              resourceName={selected.name}
              imageUrl={selected.imageUrl}
              onChange={fetchResources}
              onFeedback={snackbar.show}
            />
          )
        }
        sections={
          selected
            ? [
                {
                  title: "Detalle",
                  rows: [
                    { label: "Descripción", value: selected.description },
                    { label: "Categoría", value: selected.category },
                    { label: "Cantidad", value: `${selected.quantity} unidades` },
                    {
                      label: "Cómo se reserva",
                      value:
                        selected.bookingMode === "Daily"
                          ? `Por días · de ${formatDays(selected.minDurationDays)} a ${formatDays(selected.maxDurationDays)}`
                          : `Por horas · de ${formatDuration(selected.minDurationMinutes)} a ${formatDuration(selected.maxDurationMinutes)}`,
                    },
                    {
                      label: "Requiere aprobación",
                      value: <StatusBadge label={selected.requiresApproval ? "Sí" : "No"} />,
                    },
                  ],
                },
              ]
            : []
        }
        actions={
          selected && (
            <Button
              variant="contained"
              onClick={() =>
                formModal.open(
                  {
                    name: selected.name,
                    category: selected.category,
                    description: selected.description ?? "",
                    quantity: selected.quantity,
                    requiresApproval: selected.requiresApproval,
                    bookingMode: selected.bookingMode,
                    minDurationMinutes: selected.minDurationMinutes,
                    maxDurationMinutes: selected.maxDurationMinutes,
                    minDurationDays: selected.minDurationDays,
                    maxDurationDays: selected.maxDurationDays,
                    businessHours: JSON.stringify(
                      selected.businessHours.length
                        ? selected.businessHours
                        : defaultBusinessHours(),
                    ),
                  },
                  selected,
                )
              }
            >
              Editar datos
            </Button>
          )
        }
      />

      {formModal.Modal}
      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
