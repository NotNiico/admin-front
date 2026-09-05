import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Alert, Box, Button, Link, Typography } from "@mui/material";
import AuthLayout from "../components/AuthLayout";
import LabeledField from "../components/LabeledField";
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

  if (sent) {
    return (
      <AuthLayout>
        <Alert severity="success" sx={{ mb: 3 }}>
          Si el email existe, recibirás instrucciones para restablecer tu contraseña.
        </Alert>
        <Box sx={{ textAlign: "center" }}>
          <Link component={RouterLink} to="/login">
            Volver al login
          </Link>
        </Box>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <Typography sx={{ mb: 3 }}>Recuperar contraseña</Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <LabeledField
        label="Correo electrónico"
        type="email"
        placeholder="admin@empresa.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
      />

      <Button
        fullWidth
        variant="contained"
        onClick={handleSubmit}
        loading={loading}
        sx={{ mb: 2 }}
      >
        Enviar link
      </Button>

      <Box sx={{ textAlign: "center" }}>
        <Link component={RouterLink} to="/login">
          Volver al login
        </Link>
      </Box>
    </AuthLayout>
  );
}
