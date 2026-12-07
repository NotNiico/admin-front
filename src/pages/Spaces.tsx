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
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import DetailDrawer from "../components/DetailDrawer";
import SpaceImageManager from "../components/SpaceImageManager";
import FilterBar from "../components/FilterBar";
import FilterSelect from "../components/FilterSelect";
import TableState from "../components/TableState";
import TableProgressBar from "../components/TableProgressBar";
import EntityThumb from "../components/EntityThumb";
import { useSnackbar } from "../hooks/useSnackbar";
import { useFreshUser } from "../hooks/useFreshUser";
import { MIN_PROGRESS_MS, useFilteredTable } from "../hooks/useFilteredTable";
import { matchesSearch } from "../utils/textMatching";
import { useFormModal, type FieldDef } from "../hooks/useFormModal";
import { useConfirmModal } from "../hooks/useConfirmModal";
import BusinessHoursField from "../components/BusinessHoursField";
import {
  DEFAULT_MAX_DURATION,
  DEFAULT_MIN_DURATION,
  DURATION_OPTIONS,
  defaultBusinessHours,
  formatDuration,
  longestOpenWindowMinutes,
  validateBusinessHours,
  validateDurationLimits,
} from "../utils/businessHours";
import {
  createSpace,
  deleteSpace,
  getSpaceRemoval,
  getSpaces,
  removeSpace,
  updateSpace,
  type BusinessHoursDto,
  type SpaceBody,
  type SpaceDto
} from "../services/spaceEndpoints";
import { serverLink, serverMessage } from "../utils/apiError";

const SPACE_TYPES = ["Sala", "Auditorio", "Escritorio"];

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: "active", label: "Activo" },
  { value: "inactive", label: "Inactivo" },
];

const COLUMNS = [
  { label: "", width: 64 },
  { label: "Nombre" },
  { label: "Tipo" },
  { label: "Capacidad" },
  { label: "Coworking", coworkingOnly: true },
  { label: "Req. Aprobación" },
  { label: "Estado" },
  { label: "Acciones" },
];

const spaceFields = (coworkingEnabled: boolean): FieldDef[] => [
  { type: "text", name: "name", label: "Nombre", required: true, maxLength: 100 },
  {
    type: "select",
    name: "type",
    label: "Tipo",
    required: true,
    options: SPACE_TYPES.map((t) => ({ value: t, label: t })),
  },
  { type: "number", name: "capacity", label: "Capacidad", required: true, min: 1, max: 10000 },
  { type: "text", name: "description", label: "Descripción", multiline: true, rows: 2 },
  {
    type: "row",
    fields: [
      { type: "checkbox", name: "hasProjector", label: "Tiene proyector" },
      { type: "checkbox", name: "hasSound", label: "Tiene sonido" },
    ],
  },
  {
    type: "row",
    fields: [
      ...(coworkingEnabled
        ? [{ type: "checkbox" as const, name: "isCoworking", label: "Es coworking" }]
        : []),
      { type: "checkbox", name: "requiresApproval", label: "Requiere aprobación" },
    ],
  },
  {
    type: "row",
    label: "Duración de la reserva",
    fields: [
      {
        type: "select",
        name: "minDurationMinutes",
        label: "Min.",
        required: true,
        options: DURATION_OPTIONS,
        defaultValue: DEFAULT_MIN_DURATION,
      },
      {
        type: "select",
        name: "maxDurationMinutes",
        label: "Max.",
        required: true,
        options: DURATION_OPTIONS,
        defaultValue: DEFAULT_MAX_DURATION,
      },
    ],
  },
  {
    type: "custom",
    name: "businessHours",
    label: "Disponibilidad",
    defaultValue: JSON.stringify(defaultBusinessHours()),
    render: (value, setValue) => <BusinessHoursField value={value} onChange={setValue} />,
    validate: (value) => validateBusinessHours(JSON.parse(value) as BusinessHoursDto[]),
  },
];

export default function Spaces() {
  const { user } = useFreshUser();
  const coworkingEnabled = Boolean(user?.organizationCoworkingEnabled);
  const columns = COLUMNS.filter((col) => coworkingEnabled || !col.coworkingOnly);
  const [spaces, setSpaces] = useState<SpaceDto[]>([]);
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
    filters: { status: "", type: "" },
  });

  const snackbar = useSnackbar();

  const { show } = snackbar;

  const [reloadKey, setReloadKey] = useState(0);
  const [fetching, setFetching] = useState(false);
  const refreshing = fetching && !loading;
  const fetchSpaces = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setFetching(true);
      const startedAt = Date.now();
      try {
        const data = await getSpaces(true);
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        setSpaces(data);
      } catch {
        if (!ignore) show("Error al cargar los espacios", "error");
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

  const formModal = useFormModal<SpaceDto>({
    fields: spaceFields(coworkingEnabled),
    createTitle: "Nuevo espacio",
    editTitle: "Editar espacio",
    onSubmit: async (values, mode, original) => {
      const body: SpaceBody = {
        name: String(values.name),
        type: String(values.type),
        capacity: Number(values.capacity),
        description: String(values.description),
        hasProjector: Boolean(values.hasProjector),
        hasSound: Boolean(values.hasSound),
        isCoworking: Boolean(values.isCoworking),
        requiresApproval: Boolean(values.requiresApproval),
        minDurationMinutes: Number(values.minDurationMinutes),
        maxDurationMinutes: Number(values.maxDurationMinutes),
        businessHours: JSON.parse(String(values.businessHours)) as BusinessHoursDto[],
      };
      if (mode === "create") {
        await createSpace(body);
      } else {
        await updateSpace(original!.id, { ...body, isActive: original!.isActive });
      }
      await fetchSpaces();
    },
    onFeedback: snackbar.show,
    successMessages: {
      create: "Espacio creado correctamente",
      edit: "Espacio actualizado correctamente",
    },
    errorMessages: {
      create: "Error al crear el espacio",
      edit: "Error al actualizar el espacio",
    },
    validate: (values) => {
      const errors: Record<string, string> = {};
      const min = Number(values.minDurationMinutes);
      const max = Number(values.maxDurationMinutes);

      const limitsError = validateDurationLimits(min, max);
      if (limitsError) errors.maxDurationMinutes = limitsError;

      const hours = JSON.parse(String(values.businessHours)) as BusinessHoursDto[];
      const window = longestOpenWindowMinutes(hours);
      if (window > 0 && min > window)
        errors.minDurationMinutes =
          `Ningún día abre ${formatDuration(min)} seguidas; el día más largo abre ${formatDuration(window)}.`;

      return errors;
    },
  });

  const confirmModal = useConfirmModal(snackbar.show);

  const filtered = spaces.filter(
    (s) =>
      matchesSearch(search, s.name, s.type) &&
      (!filters.type || s.type === filters.type) &&
      (!filters.status || (filters.status === "active") === s.isActive),
  );

  const { page: currentPage, rows: paginated } = paginate(filtered);

  const selected = spaces.find((s) => s.id === selectedId) ?? null;

  const handleActivate = async (s: SpaceDto) => {
    try {
      await updateSpace(s.id, {
        name: s.name,
        type: s.type,
        capacity: s.capacity,
        description: s.description ?? "",
        hasProjector: s.hasProjector,
        hasSound: s.hasSound,
        isCoworking: s.isCoworking,
        requiresApproval: s.requiresApproval,
        minDurationMinutes: s.minDurationMinutes,
        maxDurationMinutes: s.maxDurationMinutes,
        businessHours: s.businessHours,
        isActive: true,
      });
      snackbar.show("Espacio activado", "success");
      await fetchSpaces();
    } catch (err) {
      snackbar.show(serverMessage(err) ?? "Error al activar el espacio", "error", serverLink(err));
    }
  };

  const handleDeactivate = async (s: SpaceDto) => {
    let upcoming;
    try {
      upcoming = (await getSpaceRemoval(s.id)).upcoming;
    } catch (err) {
      snackbar.show(serverMessage(err) ?? "Error al consultar las reservas del espacio", "error");
      return;
    }

    const kept =
      upcoming === 0
        ? ""
        : upcoming === 1
          ? " Tiene 1 reserva próxima, que se mantiene."
          : ` Tiene ${upcoming} reservas próximas, que se mantienen.`;
    confirmModal.open({
      title: "Dar de baja el espacio",
      description: `¿Seguro que querés dar de baja "${s.name}"? Deja de aceptar reservas nuevas y lo podés volver a activar cuando quieras.${kept}`,
      confirmLabel: "Dar de baja",
      onConfirm: async () => {
        await deleteSpace(s.id);
        await fetchSpaces();
      },
      successMessage: "Espacio dado de baja",
      errorMessage: "Error al dar de baja el espacio",
    });
  };

  const handleRemove = async (s: SpaceDto) => {
    let removal;
    try {
      removal = await getSpaceRemoval(s.id);
    } catch (err) {
      snackbar.show(serverMessage(err) ?? "Error al consultar si el espacio se puede eliminar", "error");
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
      await removeSpace(s.id);
      await fetchSpaces();
    };

    if (removal.outcome === "Delete") {
      confirmModal.open({
        title: "Eliminar espacio",
        description: `¿Seguro que querés eliminar "${s.name}"? Se borra definitivamente y no se puede deshacer.`,
        confirmLabel: "Eliminar",
        onConfirm,
        successMessage: "Espacio eliminado",
        errorMessage: "Error al eliminar el espacio",
      });
      return;
    }

    const count = removal.reservations === 1 ? "1 reserva" : `${removal.reservations} reservas`;
    confirmModal.open({
      title: "Quitar espacio del panel",
      description: `"${s.name}" tiene ${count} en su historial, así que no se puede borrar. En su lugar se quita del panel: deja de aparecer en esta lista y no se puede volver a activar. El historial de reservas se conserva.`,
      confirmLabel: "Quitar del panel",
      onConfirm,
      successMessage: "Espacio quitado del panel",
      errorMessage: "Error al quitar el espacio del panel",
    });
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Espacios"
        subtitle="Administrá los espacios de tu organización"
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          onReload={fetchSpaces}
          reloading={loading}
          action={{ label: "+ Nuevo Espacio", onClick: () => formModal.open() }}
        >
          <FilterSelect
            label="Estado"
            value={filters.status}
            onChange={setFilter("status")}
            options={STATUS_OPTIONS}
            minWidth={120}
          />
          <FilterSelect
            label="Tipo"
            value={filters.type}
            onChange={setFilter("type")}
            options={SPACE_TYPES.map((t) => ({ value: t, label: t }))}
          />
        </FilterBar>

        <TableContainer
          component={Paper}
          sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                {columns.map((col, i) => (
                  <TableCell key={col.label || i} sx={{ width: col.width }}>
                    {col.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              <TableProgressBar columns={columns.length} active={refreshing} />
              <TableState
                loading={loading}
                isEmpty={filtered.length === 0}
                columns={columns.length}
                emptyMessage="Todavía no hay espacios cargados"
                isFiltered={isFiltered}
                onClearFilters={clearFilters}
              >
                {paginated.map((s) => (
                  <TableRow
                    key={s.id}
                    hover
                    onClick={() => setSelectedId(s.id)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell>
                      <EntityThumb
                        src={s.images[0]?.url}
                        thumbnailSrc={s.images[0]?.thumbnailUrl}
                        alt={`Imagen de ${s.name}`}
                        fallback={<ImageRoundedIcon />}
                      />
                    </TableCell>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>{s.type}</TableCell>
                    <TableCell>{s.capacity}</TableCell>
                    {coworkingEnabled && (
                      <TableCell>
                        <StatusBadge label={s.isCoworking ? "Sí" : "No"} />
                      </TableCell>
                    )}
                    <TableCell>
                      <StatusBadge label={s.requiresApproval ? "Sí" : "No"} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={s.isActive ? "Activo" : "Inactivo"} />
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Stack direction="row" spacing={1}>
                        <Button
                          variant="outlined"
                          onClick={() =>
                            formModal.open(
                              {
                                name: s.name,
                                type: s.type,
                                capacity: s.capacity,
                                description: s.description ?? "",
                                hasProjector: s.hasProjector,
                                hasSound: s.hasSound,
                                isCoworking: s.isCoworking,
                                requiresApproval: s.requiresApproval,
                                minDurationMinutes: s.minDurationMinutes,
                                maxDurationMinutes: s.maxDurationMinutes,
                                businessHours: JSON.stringify(
                                  s.businessHours.length ? s.businessHours : defaultBusinessHours(),
                                ),
                              },
                              s,
                            )
                          }
                        >
                          Editar
                        </Button>
                        <Button
                          variant={s.isActive ? "danger" : "soft"}
                          color="success"
                          onClick={() =>
                            s.isActive ? handleDeactivate(s) : handleActivate(s)
                          }
                        >
                          {s.isActive ? "Dar de baja" : "Activar"}
                        </Button>
                        {!s.isActive && (
                          <Button variant="danger" onClick={() => handleRemove(s)}>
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
        subtitle={selected?.type}
        statusLabel={selected ? (selected.isActive ? "Activo" : "Inactivo") : undefined}
        media={
          selected && (
            <SpaceImageManager
              spaceId={selected.id}
              spaceName={selected.name}
              images={selected.images}
              onChange={fetchSpaces}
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
                    { label: "Capacidad", value: `${selected.capacity} personas` },
                    { label: "Tipo", value: selected.type },
                  ],
                },
                {
                  title: "Configuración",
                  rows: [
                    {
                      label: "Proyector",
                      value: <StatusBadge label={selected.hasProjector ? "Sí" : "No"} />,
                    },
                    {
                      label: "Sonido",
                      value: <StatusBadge label={selected.hasSound ? "Sí" : "No"} />,
                    },
                    ...(coworkingEnabled
                      ? [
                          {
                            label: "Coworking",
                            value: <StatusBadge label={selected.isCoworking ? "Sí" : "No"} />,
                          },
                        ]
                      : []),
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
                    type: selected.type,
                    capacity: selected.capacity,
                    description: selected.description ?? "",
                    hasProjector: selected.hasProjector,
                    hasSound: selected.hasSound,
                    isCoworking: selected.isCoworking,
                    requiresApproval: selected.requiresApproval,
                    minDurationMinutes: selected.minDurationMinutes,
                    maxDurationMinutes: selected.maxDurationMinutes,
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
