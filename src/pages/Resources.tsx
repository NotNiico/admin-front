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
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import DetailDrawer from "../components/DetailDrawer";
import ResourceImageManager from "../components/ResourceImageManager";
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

  // El endpoint devuelve todos los recursos: la búsqueda y los filtros aplican
  // sobre el total y la paginación es solo de presentación.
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
            onChange={(e) => resetPage(setSearch)(e.target.value)}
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
                  "",
                  "Nombre",
                  "Categoría",
                  "Cantidad",
                  "Req. Aprobación",
                  "Estado",
                  "Acciones",
                ].map((col, i) => (
                  <TableCell
                    key={col || `col-${i}`}
                    sx={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#374151",
                      py: 2,
                      width: col === "" ? 64 : undefined,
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
                      No se encontraron recursos
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((r) => (
                  <TableRow
                    key={r.id}
                    hover
                    onClick={() => setSelectedId(r.id)}
                    sx={{ "&:last-child td": { border: 0 }, cursor: "pointer" }}
                  >
                    <TableCell>
                      {r.imageUrl ? (
                        <Box
                          component="img"
                          src={r.imageUrl}
                          alt={`Imagen de ${r.name}`}
                          sx={{
                            width: 44,
                            height: 44,
                            objectFit: "cover",
                            borderRadius: 1.5,
                            display: "block",
                            border: "1px solid",
                            borderColor: "divider",
                          }}
                        />
                      ) : (
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 1.5,
                            bgcolor: "action.hover",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Inventory2RoundedIcon
                            sx={{ fontSize: 18, color: "text.disabled" }}
                          />
                        </Box>
                      )}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{r.name}</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{r.category}</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{r.quantity}</TableCell>
                    <TableCell>
                      <StatusBadge label={r.requiresApproval ? "Sí" : "No"} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={r.isActive ? "Activo" : "Inactivo"} />
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                          size="small"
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
                          sx={{ fontSize: 12, py: 1, minWidth: 60 }}
                        >
                          Editar
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color={r.isActive ? "error" : "success"}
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
                          sx={{ fontSize: 12, py: 1, minWidth: 64 }}
                        >
                          {r.isActive ? "Eliminar" : "Activar"}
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
              size="small"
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
