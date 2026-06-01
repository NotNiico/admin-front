import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Snackbar,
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
import { useAuth } from "../context/AuthContext";
import {
  activateUser,
  changeUserRole,
  deactivateUser,
  getUsers,
  type UserDto,
} from "../services/userEndpoints";

const PAGE_SIZE = 20;

const ROLE_TO_NUM: Record<string, 1 | 2 | 3> = {
  Administrador: 1,
  Empleado: 2,
  EmpleadoExterno: 3,
};

export default function Usuarios() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [filterRol, setFilterRol] = useState("Todos");
  const [filterEstado, setFilterEstado] = useState("Todos");

  const [roleDialog, setRoleDialog] = useState<{
    open: boolean;
    userId: number | null;
    currentRole: string;
  }>({ open: false, userId: null, currentRole: "" });
  const [newRole, setNewRole] = useState("");
  const [saving, setSaving] = useState(false);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });

  const showSnackbar = (message: string, severity: "success" | "error") =>
    setSnackbar({ open: true, message, severity });

  const fetchUsers = async (p = page) => {
    setLoading(true);
    try {
      const data = await getUsers(p, PAGE_SIZE);
      setUsers(data.items);
      setTotalPages(data.totalPages);
    } catch {
      showSnackbar("Error al cargar los usuarios", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(page);
  }, [page]);

  const filtered = users.filter(
    (u) =>
      (u.fullName.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())) &&
      (filterRol === "Todos" || u.role === filterRol) &&
      (filterEstado === "Todos" ||
        (filterEstado === "Activo" ? u.isActive : !u.isActive)),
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
      await fetchUsers(page);
    } catch {
      showSnackbar("Error al actualizar el estado del usuario", "error");
    }
  };

  const openRoleDialog = (u: UserDto) => {
    setRoleDialog({ open: true, userId: u.id, currentRole: u.role });
    setNewRole(u.role);
  };

  const closeRoleDialog = () =>
    setRoleDialog({ open: false, userId: null, currentRole: "" });

  const handleRoleChange = async () => {
    if (!roleDialog.userId || !newRole) return;
    const roleNum = ROLE_TO_NUM[newRole];
    if (!roleNum) return;
    setSaving(true);
    try {
      await changeUserRole(roleDialog.userId, roleNum);
      showSnackbar("Rol actualizado correctamente", "success");
      closeRoleDialog();
      await fetchUsers(page);
    } catch {
      showSnackbar("Error al cambiar el rol", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Usuarios"
        subtitle="Gestioná los usuarios de tu organización"
        action={{ label: "+ Invitar Usuario", onClick: () => {} }}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 3.5 }, overflow: "hidden" }}>
        <Paper
          elevation={0}
          sx={{
            border: "1px solid #E5E7EB",
            p: 1.5,
            mb: 2,
            display: "flex",
            flexWrap: { xs: "wrap", sm: "nowrap" },
            gap: 1.5,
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
              <MenuItem value="EmpleadoExterno">Empleado Externo</MenuItem>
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
                      sx={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#374151",
                        py: 1.5,
                      }}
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
                    <TableRow
                      key={u.id}
                      sx={{ "&:last-child td": { border: 0 } }}
                    >
                      <TableCell sx={{ fontSize: 13 }}>{u.fullName}</TableCell>
                      <TableCell sx={{ fontSize: 13, color: "#4B5563" }}>
                        {u.email}
                      </TableCell>
                      <TableCell>
                        <StatusBadge label={u.role} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={u.isActive ? "Activo" : "Inactivo"}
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
                            onClick={() => openRoleDialog(u)}
                            sx={{ fontSize: 12, py: 0.5, minWidth: 60 }}
                          >
                            Editar
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color={u.isActive ? "error" : "success"}
                            disabled={isSelf}
                            onClick={() => handleToggleActive(u)}
                            sx={{ fontSize: 12, py: 0.5, minWidth: 80 }}
                          >
                            {u.isActive ? "Desactivar" : "Activar"}
                          </Button>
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
            count={totalPages * PAGE_SIZE}
            page={page - 1}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            onPageChange={(_, newPage) => setPage(newPage + 1)}
            labelDisplayedRows={({ from, to, count }) =>
              `${from}–${to} de ${count}`
            }
          />
        </TableContainer>
      </Box>

      <Dialog
        open={roleDialog.open}
        onClose={closeRoleDialog}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontSize: 15, fontWeight: 600 }}>
          Cambiar rol
        </DialogTitle>
        <DialogContent>
          <FormControl fullWidth size="small" sx={{ mt: 1 }}>
            <Select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
            >
              <MenuItem value="Administrador">Administrador</MenuItem>
              <MenuItem value="Empleado">Empleado</MenuItem>
              <MenuItem value="EmpleadoExterno">Empleado Externo</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={closeRoleDialog}>
            Cancelar
          </Button>
          <Button
            size="small"
            variant="contained"
            disabled={saving || newRole === roleDialog.currentRole}
            onClick={handleRoleChange}
            startIcon={saving ? <CircularProgress size={14} /> : null}
          >
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </AdminLayout>
  );
}
