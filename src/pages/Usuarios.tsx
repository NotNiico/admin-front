import { useState } from "react";
import {
  Box,
  InputAdornment,
  TextField,
  Select,
  MenuItem,
  FormControl,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";

// Mocked
// TODO: reemplzar cuandoesten los endpoints y la db funcionando
const DATA = [
  {
    nombre: "María García",
    email: "maria@empresa.com",
    rol: "Empleado",
    estado: "Activo",
    creado: "01/03/2025",
  },
  {
    nombre: "Juan Rodríguez",
    email: "juan@empresa.com",
    rol: "Administrador",
    estado: "Activo",
    creado: "15/01/2025",
  },
  {
    nombre: "Ana Martínez",
    email: "ana@empresa.com",
    rol: "Empleado",
    estado: "Activo",
    creado: "20/02/2025",
  },
  {
    nombre: "Carlos López",
    email: "carlos@empresa.com",
    rol: "EmpleadoExterno",
    estado: "Activo",
    creado: "05/04/2025",
  },
  {
    nombre: "Luis Fernández",
    email: "luis@empresa.com",
    rol: "Empleado",
    estado: "Inactivo",
    creado: "10/12/2024",
  },
];

export default function Usuarios() {
  const [search, setSearch] = useState("");
  const [filterRol, setFilterRol] = useState("Todos");
  const [filterEstado, setFilterEstado] = useState("Todos");

  const filtered = DATA.filter(
    (r) =>
      (r.nombre.toLowerCase().includes(search.toLowerCase()) ||
        r.email.toLowerCase().includes(search.toLowerCase())) &&
      (filterRol === "Todos" || r.rol === filterRol) &&
      (filterEstado === "Todos" || r.estado === filterEstado),
  );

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
              {filtered.map((r, i) => (
                <TableRow key={i} sx={{ "&:last-child td": { border: 0 } }}>
                  <TableCell sx={{ fontSize: 13 }}>{r.nombre}</TableCell>
                  <TableCell sx={{ fontSize: 13, color: "#4B5563" }}>
                    {r.email}
                  </TableCell>
                  <TableCell>
                    <StatusBadge label={r.rol} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge label={r.estado} />
                  </TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{r.creado}</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: 12, py: 0.5, minWidth: 60 }}
                      >
                        Editar
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color={r.estado === "Inactivo" ? "success" : "error"}
                        sx={{ fontSize: 12, py: 0.5, minWidth: 80 }}
                      >
                        {r.estado === "Inactivo" ? "Activar" : "Desactivar"}
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </AdminLayout>
  );
}
