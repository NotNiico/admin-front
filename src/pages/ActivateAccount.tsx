import { useState } from "react";
import { useSearchParams, Navigate, useNavigate } from "react-router-dom";
import { Alert, Button, Typography } from "@mui/material";
import AuthLayout from "../components/AuthLayout";
import LabeledField from "../components/LabeledField";
import { activateAccount } from "../services/authEndpoints";
import { useAuth } from "../context/auth";
import { passwordLengthError } from "../utils/password";
import axios from "axios";

export default function ActivateAccount() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  const { loginFromTokens } = useAuth();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mobileOnly, setMobileOnly] = useState(false);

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
      const { token: authToken, refreshToken, role } = await activateAccount(token, newPassword);
      if (role === "Empleado" || role === "EmpleadoExterno") {
        setMobileOnly(true);
        return;
      }
      const { mustChangePassword } = await loginFromTokens(authToken, refreshToken);
      navigate(mustChangePassword ? "/change-password" : "/calendario", { replace: true });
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

  if (mobileOnly) {
    return (
      <AuthLayout>
        <Alert severity="success" sx={{ mb: 2 }}>
          ¡Tu cuenta fue activada correctamente!
        </Alert>
        <Typography variant="body2" color="text.secondary">
          Podés iniciar sesión desde la app móvil de Optimeet con tu email y la contraseña que acabás de crear.
        </Typography>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <Typography variant="h5" sx={{ mb: 1 }}>
        Activá tu cuenta en Optimeet
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Ingresá una contraseña para acceder
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
          <Typography variant="metaText" sx={{ display: "block", mt: 1 }}>
            Si el problema persiste, contactá a tu administrador.
          </Typography>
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
      >
        Activar cuenta
      </Button>
    </AuthLayout>
  );
}
