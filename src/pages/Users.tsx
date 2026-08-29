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
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import { useAuth } from "../context/auth";
import { useSnackbar } from "../hooks/useSnackbar";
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

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const data = await getUsers(page, PAGE_SIZE);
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
  }, [page, reloadKey, showSnackbar]);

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

  const filtered = users.filter(
    (u) =>
      (u.fullName.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())) &&
      (filterRol === "Todos" || u.role === filterRol) &&
      (filterEstado === "Todos" ||
        (filterEstado === "Activo" && u.isActive) ||
        (filterEstado === "Inactivo" && !u.isActive && !u.invitationPending) ||
        (filterEstado === "Invitación pendiente" && u.invitationPending)),
  );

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
            onChange={(e) => setSearch(e.target.value)}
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
              onChange={(e) => setFilterEstado(e.target.value)}
            >
              <MenuItem value="Todos">Estado</MenuItem>
              <MenuItem value="Activo">Activo</MenuItem>
              <MenuItem value="Inactivo">Inactivo</MenuItem>
              <MenuItem value="Invitación pendiente">Invitación pendiente</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              value={filterRol}
              onChange={(e) => setFilterRol(e.target.value)}
            >
              <MenuItem value="Todos">Rol</MenuItem>
              <MenuItem value="Empleado">Empleado</MenuItem>
              <MenuItem value="Administrador">Administrador</MenuItem>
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
                {["Nombre", "Email", "Rol", "Estado", "Creado", "Acciones"].map(
                  (col) => (
                    <TableCell
                      key={col}
                      sx={{ fontSize: 12, fontWeight: 600, color: "#374151", py: 2 }}
                    >
                      {col}
                    </TableCell>
                  ),
                )}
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
                  <TableCell
                    colSpan={6}
                    align="center"
                    sx={{ py: 4, color: "#9CA3AF", fontSize: 13 }}
                  >
                    No se encontraron usuarios
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <TableRow key={u.id} sx={{ "&:last-child td": { border: 0 } }}>
                      <TableCell sx={{ fontSize: 13 }}>{u.fullName}</TableCell>
                      <TableCell sx={{ fontSize: 13, color: "#4B5563" }}>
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
                      <TableCell sx={{ fontSize: 13 }}>
                        {new Date(u.createdAt).toLocaleDateString("es-AR")}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: "flex", gap: 1 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            disabled={isSelf}
                            onClick={() => roleModal.open({ role: u.role }, u)}
                            sx={{ fontSize: 12, py: 1, minWidth: 60 }}
                          >
                            Editar
                          </Button>
                          {u.invitationPending ? (
                            <Button
                              size="small"
                              variant="outlined"
                              disabled={resendingId === u.id}
                              onClick={() => handleResendInvite(u)}
                              sx={{ fontSize: 12, py: 1, minWidth: 80 }}
                            >
                              {resendingId === u.id ? "Enviando..." : "Reenviar"}
                            </Button>
                          ) : (
                            <Button
                              size="small"
                              variant="outlined"
                              color={u.isActive ? "error" : "success"}
                              disabled={isSelf}
                              onClick={() => handleToggleActive(u)}
                              sx={{ fontSize: 12, py: 1, minWidth: 80 }}
                            >
                              {u.isActive ? "Desactivar" : "Activar"}
                            </Button>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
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
