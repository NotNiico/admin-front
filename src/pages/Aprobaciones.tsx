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
  Alert,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";

const DATA = [
  {
    id: "APR-012",
    solicitante: "María García",
    recurso: "Auditorio Principal",
    fecha: "12/05",
    horario: "10:00 – 12:00",
    estado: "Pendiente",
  },
  {
    id: "APR-011",
    solicitante: "Carlos López",
    recurso: "Sala de Directorio",
    fecha: "11/05",
    horario: "09:00 – 10:30",
    estado: "Pendiente",
  },
  {
    id: "APR-010",
    solicitante: "Ana Martínez",
    recurso: "Sala Coworking 2",
    fecha: "10/05",
    horario: "14:00 – 15:00",
    estado: "Aprobado",
  },
  {
    id: "APR-009",
    solicitante: "Luis Fernández",
    recurso: "Proyector Sony",
    fecha: "09/05",
    horario: "08:00 – 09:00",
    estado: "Rechazado",
  },
];

export default function Aprobaciones() {
  const [search, setSearch] = useState("");
  const [filterEstado, setFilterEstado] = useState("Todos");
  const [rows, setRows] = useState(DATA);

  const filtered = rows.filter(
    (r) =>
      (r.solicitante.toLowerCase().includes(search.toLowerCase()) ||
        r.id.includes(search)) &&
      (filterEstado === "Todos" || r.estado === filterEstado),
  );

  const pendientes = rows.filter((r) => r.estado === "Pendiente").length;

  const aprobar = (id: string) =>
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, estado: "Aprobado" } : r)),
    );

  return (
    <AdminLayout>
      <PageHeader
        title="Aprobaciones"
        subtitle={`${pendientes} solicitudes pendientes de revisión`}
      />
      <Box sx={{ p: { xs: 2, sm: 3, md: 3.5 }, overflow: "hidden" }}>
        {pendientes > 0 && (
          <Alert severity="warning" sx={{ mb: 2, fontSize: 13 }}>
            Tenés {pendientes} solicitudes pendientes que requieren tu atención.
          </Alert>
        )}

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
              <MenuItem value="Pendiente">Pendiente</MenuItem>
              <MenuItem value="Aprobado">Aprobado</MenuItem>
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
                  "# Solicitud",
                  "Solicitante",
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
                  <TableCell sx={{ fontSize: 13, fontWeight: 500 }}>
                    {r.id}
                  </TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{r.solicitante}</TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{r.recurso}</TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{r.fecha}</TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{r.horario}</TableCell>
                  <TableCell>
                    <StatusBadge label={r.estado} />
                  </TableCell>
                  <TableCell>
                    {r.estado === "Pendiente" ? (
                      <Button
                        size="small"
                        variant="contained"
                        color="success"
                        sx={{ fontSize: 12, py: 0.5 }}
                        onClick={() => aprobar(r.id)}
                      >
                        ✓ Aprobar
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
