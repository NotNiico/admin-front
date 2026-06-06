import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Typography, TextField, Button, Link, Avatar, Alert } from "@mui/material";
import AMRLoginWeb from "../assets/AMRLoginWeb.webp";
import { forgotPassword } from "../services/authEndpoints";
import axios from "axios";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!email) {
      setError("Ingresá tu email.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message ?? "Ocurrió un error. Intentá de nuevo.");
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

          {sent ? (
            <>
              <Alert severity="success" sx={{ mb: 3 }}>
                Si el email existe, recibirás instrucciones para restablecer tu contraseña.
              </Alert>
              <Box sx={{ textAlign: "center" }}>
                <Link
                  component={RouterLink}
                  to="/login"
                  underline="hover"
                  sx={{ fontSize: 14, color: "#2563EB" }}
                >
                  ← Volver al login
                </Link>
              </Box>
            </>
          ) : (
            <>
              <Typography sx={{ fontSize: 15, color: "#374151", mb: 3 }}>
                Recuperar contraseña
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              <Typography sx={{ fontSize: 12, color: "#374151", mb: 1, fontWeight: 500 }}>
                Correo electrónico
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="admin@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                {loading ? "Enviando..." : "Enviar link"}
              </Button>

              <Box sx={{ textAlign: "center", mb: 4 }}>
                <Link
                  component={RouterLink}
                  to="/login"
                  underline="hover"
                  sx={{ fontSize: 14, color: "#2563EB" }}
                >
                  ← Volver al login
                </Link>
              </Box>

              <Box sx={{ borderBottom: "1px solid #E5E7EB", mb: 2 }} />
              <Typography sx={{ fontSize: 13, color: "#9CA3AF", textAlign: "center" }}>
                © 2025 Optimeet · Todos los derechos reservados
              </Typography>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
}
