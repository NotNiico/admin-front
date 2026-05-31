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
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";

const DATA = [
  {
    nombre: "Sala de Reuniones A",
    tipo: "Sala",
    capacidad: "10 pers.",
    coworking: "No",
    aprobacion: "Sí",
    estado: "Activo",
  },
  {
    nombre: "Auditorio Principal",
    tipo: "Auditorio",
    capacidad: "100 pers.",
    coworking: "No",
    aprobacion: "Sí",
    estado: "Activo",
  },
  {
    nombre: "Sala Coworking 1",
    tipo: "Escritorio",
    capacidad: "1 pers.",
    coworking: "Sí",
    aprobacion: "No",
    estado: "Activo",
  },
  {
    nombre: "Sala de Directorio",
    tipo: "Sala",
    capacidad: "15 pers.",
    coworking: "No",
    aprobacion: "Sí",
    estado: "Activo",
  },
  {
    nombre: "Sala Coworking 2",
    tipo: "Escritorio",
    capacidad: "1 pers.",
    coworking: "Sí",
    aprobacion: "No",
    estado: "Inactivo",
  },
];

export default function Espacios() {
  const [search, setSearch] = useState("");
  const [filterTipo, setFilterTipo] = useState("Todos");
  const [filterEstado, setFilterEstado] = useState("Todos");

  const filtered = DATA.filter(
    (r) =>
      r.nombre.toLowerCase().includes(search.toLowerCase()) &&
      (filterTipo === "Todos" || r.tipo === filterTipo) &&
      (filterEstado === "Todos" || r.estado === filterEstado),
  );

  return (
    <AdminLayout>
      <PageHeader
        title="Espacios"
        subtitle="Administrá los espacios de tu organización"
        action={{ label: "+ Nuevo Espacio", onClick: () => {} }}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 3.5 }, overflow: "hidden" }}>
        {/* Filters */}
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
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <Select
              value={filterEstado}
              onChange={(e) => setFilterEstado(e.target.value)}
            >
              <MenuItem value="Todos">Estado</MenuItem>
              <MenuItem value="Activo">Activo</MenuItem>
              <MenuItem value="Inactivo">Inactivo</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <Select
              value={filterTipo}
              onChange={(e) => setFilterTipo(e.target.value)}
            >
              <MenuItem value="Todos">Tipo</MenuItem>
              <MenuItem value="Sala">Sala</MenuItem>
              <MenuItem value="Auditorio">Auditorio</MenuItem>
              <MenuItem value="Escritorio">Escritorio</MenuItem>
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
                  "Nombre",
                  "Tipo",
                  "Capacidad",
                  "Coworking",
                  "Req. Aprobación",
                  "Estado",
                  "Acciones",
                ].map((col) => (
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
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((r, i) => (
                <TableRow key={i} sx={{ "&:last-child td": { border: 0 } }}>
                  <TableCell sx={{ fontSize: 13 }}>{r.nombre}</TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{r.tipo}</TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{r.capacidad}</TableCell>
                  <TableCell>
                    <StatusBadge label={r.coworking} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge label={r.aprobacion} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge label={r.estado} />
                  </TableCell>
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
                        color="error"
                        sx={{ fontSize: 12, py: 0.5, minWidth: 64 }}
                      >
                        {r.estado === "Inactivo" ? "Activar" : "Eliminar"}
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filtered.length === 0 && (
          <Typography
            sx={{ textAlign: "center", py: 4, color: "#9CA3AF", fontSize: 14 }}
          >
            No se encontraron espacios
          </Typography>
        )}
      </Box>
    </AdminLayout>
  );
}
