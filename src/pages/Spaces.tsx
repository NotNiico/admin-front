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
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import DetailDrawer from "../components/DetailDrawer";
import SpaceImageManager from "../components/SpaceImageManager";
import FilterBar from "../components/FilterBar";
import TableState from "../components/TableState";
import EntityThumb from "../components/EntityThumb";
import { useSnackbar } from "../hooks/useSnackbar";
import { useFormModal, type FieldDef } from "../hooks/useFormModal";
import { useConfirmModal } from "../hooks/useConfirmModal";
import {
  createSpace,
  deleteSpace,
  getSpaces,
  updateSpace,
  type SpaceBody,
  type SpaceDto
} from "../services/spaceEndpoints";

const SPACE_TYPES = ["Sala", "Auditorio", "Escritorio"];

const PAGE_SIZE = 10;

const COLUMNS = [
  { label: "", width: 64 },
  { label: "Nombre" },
  { label: "Tipo" },
  { label: "Capacidad" },
  { label: "Coworking" },
  { label: "Req. Aprobación" },
  { label: "Estado" },
  { label: "Acciones" },
];

const SPACE_FIELDS: FieldDef[] = [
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
  { type: "checkbox", name: "hasProjector", label: "Tiene proyector" },
  { type: "checkbox", name: "hasSound", label: "Tiene sonido" },
  { type: "checkbox", name: "isCoworking", label: "Es coworking" },
  { type: "checkbox", name: "requiresApproval", label: "Requiere aprobación" }
];

export default function Spaces() {
  const [spaces, setSpaces] = useState<SpaceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("Todos");
  const [filterEstado, setFilterEstado] = useState("Todos");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const snackbar = useSnackbar();

  const { show } = snackbar;

  const [reloadKey, setReloadKey] = useState(0);
  const fetchSpaces = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await getSpaces();
        if (!ignore) setSpaces(data);
      } catch {
        if (!ignore) show("Error al cargar los espacios", "error");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [reloadKey, show]);

  const formModal = useFormModal<SpaceDto>({
    fields: SPACE_FIELDS,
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
    }
  });

  const confirmModal = useConfirmModal(snackbar.show);

  const filtered = spaces.filter(
    (s) =>
      (s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.type.toLowerCase().includes(search.toLowerCase())) &&
      (filterType === "Todos" || s.type === filterType) &&
      (filterEstado === "Todos" ||
        (filterEstado === "Activo" ? s.isActive : !s.isActive)),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const resetPage = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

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
        isActive: true,
      });
      snackbar.show("Espacio activado", "success");
      await fetchSpaces();
    } catch {
      snackbar.show("Error al activar el espacio", "error");
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Espacios"
        subtitle="Administrá los espacios de tu organización"
        action={{ label: "+ Nuevo Espacio", onClick: () => formModal.open() }}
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
              value={filterType}
              onChange={(e) => resetPage(setFilterType)(e.target.value)}
            >
              <MenuItem value="Todos">Tipo</MenuItem>
              {SPACE_TYPES.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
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
                emptyMessage="No se encontraron espacios"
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
                        alt={`Imagen de ${s.name}`}
                        fallback={<ImageRoundedIcon />}
                      />
                    </TableCell>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>{s.type}</TableCell>
                    <TableCell>{s.capacity}</TableCell>
                    <TableCell>
                      <StatusBadge label={s.isCoworking ? "Sí" : "No"} />
                    </TableCell>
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
                            s.isActive
                              ? confirmModal.open({
                                  title: "Eliminar espacio",
                                  description: `¿Seguro que querés eliminar "${s.name}"?`,
                                  onConfirm: async () => {
                                    await deleteSpace(s.id);
                                    await fetchSpaces();
                                  },
                                  successMessage: "Espacio eliminado",
                                  errorMessage: "Error al eliminar el espacio",
                                })
                              : handleActivate(s)
                          }
                        >
                          {s.isActive ? "Eliminar" : "Activar"}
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
                    {
                      label: "Coworking",
                      value: <StatusBadge label={selected.isCoworking ? "Sí" : "No"} />,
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
                    type: selected.type,
                    capacity: selected.capacity,
                    description: selected.description ?? "",
                    hasProjector: selected.hasProjector,
                    hasSound: selected.hasSound,
                    isCoworking: selected.isCoworking,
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
