import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Typography, TextField, Button, Avatar, Alert } from "@mui/material";
import AMRLoginWeb from "../assets/AMRLoginWeb.webp";
import { changeMyPassword } from "../services/userEndpoints";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function ChangePassword() {
  const navigate = useNavigate();
  const { refreshSession } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Completá todos los campos.");
      return;
    }
    if (newPassword.length < 8) {
      setError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await changeMyPassword(currentPassword, newPassword);
      await refreshSession();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        setError(err.response.data?.message ?? "Contraseña actual incorrecta.");
      } else {
        setError("Ocurrió un error inesperado.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: "flex", height: "100vh", bgcolor: "#F1F5F9" }}>
      <Box
        sx={{
          flex: "0 0 57%",
          backgroundImage: `url(${AMRLoginWeb})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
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
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 4 }}>
            <Avatar sx={{ width: 36, height: 36, bgcolor: "#2563EB", fontSize: 16, fontWeight: 700 }}>
              O
            </Avatar>
            <Typography sx={{ fontWeight: 700, fontSize: 22 }}>Optimeet</Typography>
          </Box>

          <Box sx={{ borderBottom: "1px solid #E5E7EB", mb: 3 }} />

          <Typography sx={{ fontSize: 15, color: "#374151", mb: 1, fontWeight: 600 }}>
            Cambiá tu contraseña temporal
          </Typography>
          <Typography sx={{ fontSize: 13, color: "#6B7280", mb: 3 }}>
            Por seguridad, debés establecer una contraseña personal antes de continuar.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Typography sx={{ fontSize: 12, color: "#374151", mb: 1, fontWeight: 500 }}>
            Contraseña temporal
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="password"
            placeholder="••••••••••"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            sx={{ mb: 3 }}
          />

          <Typography sx={{ fontSize: 12, color: "#374151", mb: 1, fontWeight: 500 }}>
            Nueva contraseña
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="password"
            placeholder="••••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            sx={{ mb: 3 }}
          />

          <Typography sx={{ fontSize: 12, color: "#374151", mb: 1, fontWeight: 500 }}>
            Confirmar nueva contraseña
          </Typography>
          <TextField
            fullWidth
            size="small"
            type="password"
            placeholder="••••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            sx={{ mb: 3 }}
          />

          <Button
            fullWidth
            variant="contained"
            size="medium"
            onClick={handleSubmit}
            disabled={loading}
            sx={{ mb: 2, py: 1 }}
          >
            {loading ? "Guardando..." : "Guardar contraseña"}
          </Button>

          <Box sx={{ borderBottom: "1px solid #E5E7EB", mb: 2 }} />
          <Typography sx={{ fontSize: 13, color: "#9CA3AF", textAlign: "center" }}>
            © 2025 Optimeet · Todos los derechos reservados
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
