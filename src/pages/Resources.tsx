import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  FormControl,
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
} from "@mui/material";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import DetailDrawer from "../components/DetailDrawer";
import ResourceImageManager from "../components/ResourceImageManager";
import FilterBar from "../components/FilterBar";
import TableState from "../components/TableState";
import EntityThumb from "../components/EntityThumb";
import { useSnackbar } from "../hooks/useSnackbar";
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

export default function Resources() {
  const [resources, setResources] = useState<ResourceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("Todos");
  const [filterEstado, setFilterEstado] = useState("Todos");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const snackbar = useSnackbar();

  const { show } = snackbar;

  const [reloadKey, setReloadKey] = useState(0);
  const fetchResources = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await getResources();
        if (!ignore) setResources(data);
      } catch {
        if (!ignore) show("Error al cargar los recursos", "error");
      } finally {
        if (!ignore) setLoading(false);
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
      (r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.category.toLowerCase().includes(search.toLowerCase())) &&
      (filterCategory === "Todos" || r.category === filterCategory) &&
      (filterEstado === "Todos" ||
        (filterEstado === "Activo" ? r.isActive : !r.isActive)),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const resetPage = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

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
        action={{ label: "+ Nuevo Recurso", onClick: () => formModal.open() }}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <FilterBar search={search} onSearchChange={resetPage(setSearch)}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select
              value={filterEstado}
              onChange={(e) => resetPage(setFilterEstado)(e.target.value)}
            >
              <MenuItem value="Todos">Estado</MenuItem>
              <MenuItem value="Activo">Activo</MenuItem>
              <MenuItem value="Inactivo">Inactivo</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              value={filterCategory}
              onChange={(e) => resetPage(setFilterCategory)(e.target.value)}
            >
              <MenuItem value="Todos">Categoría</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </FilterBar>

        <TableContainer component={Paper}>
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
              <TableState
                loading={loading}
                isEmpty={filtered.length === 0}
                columns={COLUMNS.length}
                emptyMessage="No se encontraron recursos"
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
