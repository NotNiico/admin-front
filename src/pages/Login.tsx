import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  TextField,
  Button,
  Link,
  Avatar,
} from "@mui/material";
import AMRLoginWeb from "../assets/AMRLoginWeb.webp";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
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
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3.5 }}>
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

          <Typography
            sx={{ fontSize: 12, color: "#374151", mb: 0.75, fontWeight: 500 }}
          >
            Correo electrónico
          </Typography>
          <TextField
            fullWidth
            size="small"
            placeholder="admin@empresa.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 2.5 }}
          />

          <Typography
            sx={{ fontSize: 12, color: "#374151", mb: 0.75, fontWeight: 500 }}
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
            sx={{ mb: 2.5 }}
          />

          <Button
            fullWidth
            variant="contained"
            size="medium"
            onClick={() => navigate("/dashboard")}
            sx={{ mb: 2, py: 1 }}
          >
            Iniciar sesión
          </Button>

          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Link
              href="#"
              underline="hover"
              sx={{ fontSize: 14, color: "#2563EB" }}
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </Box>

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
