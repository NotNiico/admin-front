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
import { useFormModal } from "../hooks/useFormModal";
import { useConfirmModal } from "../hooks/useConfirmModal";
import {
  createResource,
  deleteResource,
  getResources,
  updateResource,
  type ResourceBody,
  type ResourceDto
} from "../services/resourceEndpoints";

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
        const data = await getResources();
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
        isActive: true,
      });
      snackbar.show("Recurso activado", "success");
      await fetchResources();
    } catch {
      snackbar.show("Error al activar el recurso", "error");
    }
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
                            r.isActive
                              ? confirmModal.open({
                                  title: "Eliminar recurso",
                                  description: `¿Seguro que querés eliminar "${r.name}"?`,
                                  onConfirm: async () => {
                                    await deleteResource(r.id);
                                    await fetchResources();
                                  },
                                  successMessage: "Recurso eliminado",
                                  errorMessage: "Error al eliminar el recurso",
                                })
                              : handleActivate(r)
                          }
                        >
                          {r.isActive ? "Eliminar" : "Activar"}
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
