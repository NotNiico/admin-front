import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Typography,
  TextField,
  Button,
  Link,
  Avatar,
  Alert,
  Stack,
} from "@mui/material";
import AMRLoginWeb from "../assets/AMRLoginWeb.webp";
import { useAuth } from "../context/AuthContext";

// Accesos rápidos solo para desarrollo
const DEV_ACCOUNTS = [
  { label: "SuperAdmin", email: "superadmin@optimeet.com", password: "12345678" },
  { label: "Admin Optimeet", email: "admin@optimeet.com", password: "123456" },
  { label: "Admin Bookly", email: "admin@bookly.com", password: "123456" },
];

export default function Login() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setLoading(true);
    setError("");
    try {
      const { mustChangePassword, role } = await login(loginEmail, loginPassword);
      if (role === "Empleado" || role === "EmpleadoExterno") {
        await logout();
        setError("Debes ingresar desde la App movil de Optimeet para empezar a usar sus funcionalidades.");
        return;
      }
      if (mustChangePassword) {
        navigate("/change-password");
        return;
      }
      navigate(role === "SuperAdmin" ? "/super-admin" : "/dashboard");
    } catch {
      setError("Credenciales incorrectas. Verificá tu email y contraseña.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    if (!email || !password) {
      setError("Completá todos los campos.");
      return;
    }
    performLogin(email, password);
  };

  // TODO: hacer responsive
  return (
    <Box sx={{ display: "flex", height: "100vh", bgcolor: "#F1F5F9" }}>
      {/* Left image */}
      <Box
        sx={{
          flex: "0 0 57%",
          backgroundImage: `url(${AMRLoginWeb})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: "0",
          overflow: "hidden",
        }}
      />

      {/* Right form */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
        }}
      >
        <Box sx={{ width: 364 }}>
          {/* Logo */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 4 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: "#2563EB",
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              O
            </Avatar>
            <Typography sx={{ fontWeight: 700, fontSize: 22 }}>
              Optimeet
            </Typography>
          </Box>

          <Box sx={{ borderBottom: "1px solid #E5E7EB", mb: 3 }} />

          <Typography sx={{ fontSize: 15, color: "#374151", mb: 3 }}>
            Ingresá a tu panel de administración
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Typography
            sx={{ fontSize: 12, color: "#374151", mb: 1, fontWeight: 500 }}
          >
            Correo electrónico
          </Typography>
          <TextField
            fullWidth
            size="small"
            placeholder="admin@empresa.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            sx={{ mb: 3 }}
          />

          <Typography
            sx={{ fontSize: 12, color: "#374151", mb: 1, fontWeight: 500 }}
          >
            Contraseña
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="password"
            placeholder="••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            sx={{ mb: 3 }}
          />

          <Button
            fullWidth
            variant="contained"
            size="medium"
            onClick={handleLogin}
            disabled={loading}
            sx={{ mb: 2, py: 1 }}
          >
            {loading ? "Iniciando sesión..." : "Iniciar sesión"}
          </Button>

          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Link
              component={RouterLink}
              to="/forgot-password"
              underline="hover"
              sx={{ fontSize: 14, color: "#2563EB" }}
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </Box>

          {import.meta.env.DEV && (
            <Box
              sx={{
                mb: 3,
                p: 2,
                border: "1px dashed #F59E0B",
                borderRadius: 1,
                bgcolor: "#FFFBEB",
              }}
            >
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#B45309",
                  mb: 1,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Acceso rápido · solo desarrollo
              </Typography>
              <Stack direction="row" spacing={1}>
                {DEV_ACCOUNTS.map((account) => (
                  <Button
                    key={account.email}
                    size="small"
                    variant="outlined"
                    color="warning"
                    disabled={loading}
                    onClick={() => performLogin(account.email, account.password)}
                    sx={{ fontSize: 12, flex: 1, whiteSpace: "nowrap" }}
                  >
                    {account.label}
                  </Button>
                ))}
              </Stack>
            </Box>
          )}

          <Box sx={{ borderBottom: "1px solid #E5E7EB", mb: 2 }} />
          <Typography
            sx={{ fontSize: 13, color: "#9CA3AF", textAlign: "center" }}
          >
            © 2025 Optimeet · Todos los derechos reservados
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
