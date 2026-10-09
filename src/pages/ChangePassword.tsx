import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Button, Typography } from "@mui/material";
import AuthLayout from "../components/AuthLayout";
import LabeledField from "../components/LabeledField";
import { changeMyPassword } from "../services/userEndpoints";
import { useAuth } from "../context/auth";
import { passwordLengthError } from "../utils/password";
import axios from "axios";

export default function ChangePassword() {
  const navigate = useNavigate();
  const { loginFromTokens } = useAuth();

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
      const session = await changeMyPassword(currentPassword, newPassword);
      await loginFromTokens(session.token, session.refreshToken);
      navigate("/calendario", { replace: true });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        setError(err.response.data?.message ?? "Contraseña actual incorrecta.");
      } else if (axios.isAxiosError(err) && err.response?.status === 429) {
        setError(err.response.data?.message ?? "Hubo demasiados intentos seguidos. Podés volver a intentar en unos minutos.");
      } else {
        setError("Ocurrió un error inesperado.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Typography variant="h5" sx={{ mb: 1 }}>
        Cambiá tu contraseña temporal
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Por seguridad, debés establecer una contraseña personal antes de continuar.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <LabeledField
        label="Contraseña temporal"
        type="password"
        placeholder="••••••••••"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
      />

      <LabeledField
        label="Nueva contraseña"
        type="password"
        placeholder="••••••••••"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />

      <LabeledField
        label="Confirmar nueva contraseña"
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
        Guardar contraseña
      </Button>
    </AuthLayout>
  );
}
