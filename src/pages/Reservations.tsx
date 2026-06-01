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

// MOcked
// TODO: remplazar cuando los endpoints y la db funcionen
const DATA = [
  {
    usuario: "María García",
    tipo: "Espacio",
    recurso: "Sala de Reuniones A",
    fecha: "08/05",
    horario: "09:00 – 10:00",
    estado: "Confirmado",
  },
  {
    usuario: "Juan Rodríguez",
    tipo: "Recurso",
    recurso: "Proyector Sony",
    fecha: "08/05",
    horario: "10:30 – 12:00",
    estado: "Pendiente",
  },
  {
    usuario: "Ana Martínez",
    tipo: "Espacio",
    recurso: "Auditorio Principal",
    fecha: "09/05",
    horario: "14:00 – 16:00",
    estado: "Confirmado",
  },
  {
    usuario: "Carlos López",
    tipo: "Recurso",
    recurso: "Notebook Dell x2",
    fecha: "09/05",
    horario: "09:00 – 11:00",
    estado: "Cancelado",
  },
  {
    usuario: "Luis Fernández",
    tipo: "Espacio",
    recurso: "Sala Coworking 1",
    fecha: "10/05",
    horario: "15:00 – 17:00",
    estado: "Rechazado",
  },
];

export default function Reservations() {
  const [search, setSearch] = useState("");
  const [filterEstado, setFilterEstado] = useState("Todos");
  const [filterTipo, setFilterTipo] = useState("Todos");

  const filtered = DATA.filter(
    (r) =>
      (r.usuario.toLowerCase().includes(search.toLowerCase()) ||
        r.recurso.toLowerCase().includes(search.toLowerCase())) &&
      (filterEstado === "Todos" || r.estado === filterEstado) &&
      (filterTipo === "Todos" || r.tipo === filterTipo),
  );

  return (
    <AdminLayout>
      <PageHeader
        title="Reservas"
        subtitle="Todas las reservas de la organización"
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
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <Select
              value={filterTipo}
              onChange={(e) => setFilterTipo(e.target.value)}
            >
              <MenuItem value="Todos">Fecha</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <Select
              value={filterTipo}
              onChange={(e) => setFilterTipo(e.target.value)}
            >
              <MenuItem value="Todos">Tipo</MenuItem>
              <MenuItem value="Espacio">Espacio</MenuItem>
              <MenuItem value="Recurso">Recurso</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select
              value={filterEstado}
              onChange={(e) => setFilterEstado(e.target.value)}
            >
              <MenuItem value="Todos">Estado</MenuItem>
              <MenuItem value="Confirmado">Confirmado</MenuItem>
              <MenuItem value="Pendiente">Pendiente</MenuItem>
              <MenuItem value="Cancelado">Cancelado</MenuItem>
              <MenuItem value="Rechazado">Rechazado</MenuItem>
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
                  "Usuario",
                  "Tipo",
                  "Espacio / Recurso",
                  "Fecha",
                  "Horario",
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
                  <TableCell sx={{ fontSize: 13 }}>{r.usuario}</TableCell>
                  <TableCell>
                    <StatusBadge label={r.tipo} />
                  </TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{r.recurso}</TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{r.fecha}</TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{r.horario}</TableCell>
                  <TableCell>
                    <StatusBadge label={r.estado} />
                  </TableCell>
                  <TableCell>
                    {r.estado === "Confirmado" || r.estado === "Pendiente" ? (
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        sx={{ fontSize: 12, py: 0.5 }}
                      >
                        Cancelar
                      </Button>
                    ) : (
                      <Typography sx={{ fontSize: 13, color: "#9CA3AF" }}>
                        —
                      </Typography>
                    )}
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
