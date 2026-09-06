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
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import FilterBar from "../components/FilterBar";
import FilterSelect from "../components/FilterSelect";
import TableState from "../components/TableState";
import { useAuth } from "../context/auth";
import { useSnackbar } from "../hooks/useSnackbar";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useFormModal } from "../hooks/useFormModal";
import {
  activateUser,
  changeUserRole,
  deactivateUser,
  getUsers,
  inviteUser,
  resendInvite,
  type UserDto,
} from "../services/userEndpoints";

const PAGE_SIZE = 10;

const COLUMNS = ["Nombre", "Email", "Rol", "Estado", "Creado", "Acciones"];

const STATUS_TO_API: Record<string, "active" | "inactive" | "invited" | undefined> = {
  Activo: "active",
  Inactivo: "inactive",
  "Invitación pendiente": "invited",
};

const ROLE_TO_NUM: Record<string, 1 | 2> = {
  Administrador: 1,
  Empleado: 2,
};

export default function Users() {
  const { user: currentUser } = useAuth();
  const { show: showSnackbar, Snackbar } = useSnackbar();

  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [search, setSearch] = useState("");
  const [filterRol, setFilterRol] = useState("Todos");
  const [filterEstado, setFilterEstado] = useState("Todos");

  const [resendingId, setResendingId] = useState<number | null>(null);

  const [reloadKey, setReloadKey] = useState(0);
  const fetchUsers = useCallback(() => setReloadKey((k) => k + 1), []);

  const debouncedSearch = useDebouncedValue(search);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await getUsers({
          page,
          pageSize: PAGE_SIZE,
          search: debouncedSearch.trim() || undefined,
          role: filterRol === "Todos" ? undefined : filterRol,
          status: STATUS_TO_API[filterEstado],
        });
        if (ignore) return;
        if (data.items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setUsers(data.items);
        setTotalCount(data.totalCount);
      } catch {
        if (!ignore) showSnackbar("Error al cargar los usuarios", "error");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [page, debouncedSearch, filterRol, filterEstado, reloadKey, showSnackbar]);

  const resetPage = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const roleModal = useFormModal<UserDto>({
    fields: [
      {
        type: "select",
        name: "role",
        label: "Rol",
        options: [
          { value: "Administrador", label: "Administrador" },
          { value: "Empleado", label: "Empleado" },
        ],
      },
    ],
    createTitle: "Cambiar rol",
    editTitle: "Cambiar rol",
    onSubmit: async (values, _, original) => {
      if (!original) return;
      const roleNum = ROLE_TO_NUM[String(values.role)];
      if (!roleNum) return;
      await changeUserRole(original.id, roleNum);
      fetchUsers();
    },
    onFeedback: showSnackbar,
    successMessages: { edit: "Rol actualizado correctamente" },
    errorMessages: { edit: "Error al cambiar el rol" },
  });

  const inviteModal = useFormModal({
    fields: [
      { type: "text", name: "fullName", label: "Nombre completo", required: true },
      { type: "text", name: "email", label: "Email", required: true },
    ],
    createTitle: "Invitar usuario",
    editTitle: "Invitar usuario",
    onSubmit: async (values) => {
      await inviteUser(String(values.fullName), String(values.email), 2);
      fetchUsers();
    },
    onFeedback: showSnackbar,
    successMessages: { create: "Invitación enviada correctamente" },
    errorMessages: { create: "Error al enviar la invitación. El email puede ya estar registrado." },
  });

  const handleToggleActive = async (u: UserDto) => {
    try {
      if (u.isActive) {
        await deactivateUser(u.id);
        showSnackbar("Usuario desactivado", "success");
      } else {
        await activateUser(u.id);
        showSnackbar("Usuario activado", "success");
      }
      fetchUsers();
    } catch {
      showSnackbar("Error al actualizar el estado del usuario", "error");
    }
  };

  const handleResendInvite = async (u: UserDto) => {
    setResendingId(u.id);
    try {
      await resendInvite(u.id);
      showSnackbar(`Invitación reenviada a ${u.email}`, "success");
    } catch {
      showSnackbar("Error al reenviar la invitación", "error");
    } finally {
      setResendingId(null);
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Usuarios"
        subtitle="Gestioná los usuarios de tu organización"
        action={{ label: "+ Invitar Usuario", onClick: () => inviteModal.open() }}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, overflow: "hidden" }}>
        <FilterBar
          search={search}
          onSearchChange={resetPage(setSearch)}
          placeholder="Buscar por nombre o email..."
        >
          <FilterSelect
            label="Estado"
            value={filterEstado}
            onChange={resetPage(setFilterEstado)}
            options={[
              { value: "Activo", label: "Activo" },
              { value: "Inactivo", label: "Inactivo" },
              { value: "Invitación pendiente", label: "Invitación pendiente" },
            ]}
            minWidth={120}
          />
          <FilterSelect
            label="Rol"
            value={filterRol}
            onChange={resetPage(setFilterRol)}
            options={[
              { value: "Empleado", label: "Empleado" },
              { value: "Administrador", label: "Administrador" },
            ]}
          />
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
                isEmpty={users.length === 0}
                columns={COLUMNS.length}
                emptyMessage="No se encontraron usuarios"
              >
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <TableRow key={u.id}>
                      <TableCell>{u.fullName}</TableCell>
                      <TableCell sx={{ color: "text.secondary" }}>
                        {u.email}
                      </TableCell>
                      <TableCell>
                        <StatusBadge label={u.role} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={
                            u.invitationPending
                              ? "Invitación pendiente"
                              : u.isActive
                              ? "Activo"
                              : "Inactivo"
                          }
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(u.createdAt).toLocaleDateString("es-AR")}
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <Button
                            variant="outlined"
                            disabled={isSelf}
                            onClick={() => roleModal.open({ role: u.role }, u)}
                          >
                            Editar
                          </Button>
                          {u.invitationPending ? (
                            <Button
                              variant="outlined"
                              loading={resendingId === u.id}
                              onClick={() => handleResendInvite(u)}
                            >
                              Reenviar
                            </Button>
                          ) : (
                            <Button
                              variant={u.isActive ? "danger" : "soft"}
                              color="success"
                              disabled={isSelf}
                              onClick={() => handleToggleActive(u)}
                            >
                              {u.isActive ? "Desactivar" : "Activar"}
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
            count={totalCount}
            page={page - 1}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            onPageChange={(_, newPage) => setPage(newPage + 1)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          />
        </TableContainer>
      </Box>

      {roleModal.Modal}
      {inviteModal.Modal}
      {Snackbar}
    </AdminLayout>
  );
}
