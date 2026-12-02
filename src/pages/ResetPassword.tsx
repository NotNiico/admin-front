import { useState } from "react";
import { useSearchParams, Link as RouterLink, Navigate } from "react-router-dom";
import { Alert, Box, Button, Link, Typography } from "@mui/material";
import AuthLayout from "../components/AuthLayout";
import LabeledField from "../components/LabeledField";
import { useAuth } from "../context/auth";
import { resetPassword } from "../services/authEndpoints";
import { passwordLengthError } from "../utils/password";
import axios from "axios";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { user, logout } = useAuth();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!token) return <Navigate to="/login" replace />;

  const handleSubmit = async () => {
    if (!newPassword || !confirmPassword) {
      setError("Completá todos los campos.");
      return;
    }
    const lengthError = passwordLengthError(newPassword);
    if (lengthError) {
      setError(lengthError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await resetPassword(token, newPassword);
      if (user) await logout();
      setSuccess(true);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message ?? "Token inválido o expirado.");
      } else {
        setError("Ocurrió un error inesperado.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <AuthLayout>
        <Alert severity="success" sx={{ mb: 3 }}>
          Contraseña actualizada. Podés iniciar sesión con tu nueva contraseña.
        </Alert>
        <Box sx={{ textAlign: "center" }}>
          <Link component={RouterLink} to="/login">
            Ir al login
          </Link>
        </Box>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <Typography sx={{ mb: 3 }}>Nueva contraseña</Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <LabeledField
        label="Nueva contraseña"
        type="password"
        placeholder="••••••••••"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />

      <LabeledField
        label="Confirmar contraseña"
        type="password"
        placeholder="••••••••••"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
      />

      <Button
        fullWidth
        variant="contained"
        onClick={handleSubmit}
        loading={loading}
        sx={{ mb: 2 }}
      >
        Guardar contraseña
      </Button>

      <Box sx={{ textAlign: "center" }}>
        <Link component={RouterLink} to="/login">
          Volver al login
        </Link>
      </Box>
    </AuthLayout>
  );
}
