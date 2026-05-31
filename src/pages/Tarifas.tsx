import {
  Box,
  InputAdornment,
  TextField,
  Select,
  MenuItem,
  FormControl,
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


// IMPORTANT: el area de coworking del back todavia no esta desarrollada, dejar esta page hasta tener todo desarrollado 
export default function Tarifas() {
  return (
    <AdminLayout>
      <PageHeader
        title="Tarifas"
        subtitle="Gestioná los precios de los espacios reservados a terceros"
        action={{ label: "+ Nueva Tarifa", onClick: () => {} }}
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
            <Select defaultValue="tbd">
              <MenuItem value="tbd">Filtro</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <Select defaultValue="tbd">
              <MenuItem value="tbd">Filtro</MenuItem>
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
                {["Espacio", "Precio / hora", "Moneda", "Estado"].map((col) => (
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
              <TableRow>
                <TableCell colSpan={4}>
                  <Typography
                    sx={{
                      textAlign: "center",
                      py: 4,
                      color: "#9CA3AF",
                      fontSize: 14,
                    }}
                  >
                    No hay tarifas configuradas
                  </Typography>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </AdminLayout>
  );
}
