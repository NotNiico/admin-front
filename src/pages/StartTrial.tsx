import { useState, type KeyboardEvent } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Alert, Box, Button, Link, Typography } from "@mui/material";
import axios from "axios";
import AuthLayout from "../components/AuthLayout";
import LabeledField from "../components/LabeledField";
import { registerOrganization } from "../services/authEndpoints";
import { EMAIL_PATTERN } from "../utils/email";


export default function StartTrial() {
  const [organizationName, setOrganizationName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ organizationName?: string; fullName?: string; email?: string }>({});

  const handleSubmit = async () => {
    const payload = {
      organizationName: organizationName.trim(),
      fullName: fullName.trim(),
      email: email.trim(),
    };
    const invalid = {
      organizationName: payload.organizationName ? undefined : "Ingresá el nombre de la empresa.",
      fullName: payload.fullName ? undefined : "Ingresá tu nombre.",
      email: !payload.email
        ? "Ingresá tu correo electrónico."
        : EMAIL_PATTERN.test(payload.email)
          ? undefined
          : "El email no tiene un formato válido.",
    };
    setFieldErrors(invalid);
    if (invalid.organizationName || invalid.fullName || invalid.email) {
      setError("");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await registerOrganization(payload);
      setSentTo(payload.email);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 429)
        setError(err.response.data?.message ?? "Hubo demasiados intentos seguidos. Podés volver a intentar en unos minutos.");
      else if (axios.isAxiosError(err) && err.response?.status === 400)
        setError("Revisá los datos: el nombre de la empresa admite hasta 150 caracteres y el tuyo hasta 100.");
      else setError("No se pudo registrar la empresa. Intentá nuevamente en unos minutos.");
    } finally {
      setLoading(false);
    }
  };

  const onEnter = (e: KeyboardEvent<HTMLDivElement>) => e.key === "Enter" && handleSubmit();

  if (sentTo) {
    return (
      <AuthLayout>
        <Typography sx={{ mb: 2 }}>Revisá tu casilla</Typography>
        <Alert severity="success" sx={{ mb: 3 }}>
          En unos minutos llega a <strong>{sentTo}</strong> un email con el enlace para activar la cuenta y elegir
          una contraseña. El enlace vence en 72 horas.
        </Alert>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Si ya tenés una cuenta con ese email, no se crea otra: ingresá desde el login.
        </Typography>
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
      <Typography sx={{ mb: 1 }}>Probá Optimeet gratis</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Registrá tu empresa y empezá con la prueba gratuita, sin tarjeta. Al terminar, la cuenta pasa al plan más
        económico y podés cambiarlo cuando quieras.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <LabeledField
        label="Nombre de la empresa"
        placeholder="Mi Empresa S.A."
        value={organizationName}
        onChange={(e) => setOrganizationName(e.target.value)}
        onKeyDown={onEnter}
        error={fieldErrors.organizationName}
      />
      <LabeledField
        label="Tu nombre"
        placeholder="Nombre y apellido"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        onKeyDown={onEnter}
        error={fieldErrors.fullName}
      />
      <LabeledField
        label="Correo electrónico"
        type="email"
        placeholder="admin@empresa.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onKeyDown={onEnter}
        error={fieldErrors.email}
      />

      <Button fullWidth variant="contained" onClick={handleSubmit} loading={loading} sx={{ mb: 2 }}>
        Crear cuenta
      </Button>

      <Box sx={{ textAlign: "center" }}>
        <Link component={RouterLink} to="/login">
          ¿Ya tenés cuenta? Ingresá
        </Link>
      </Box>
    </AuthLayout>
  );
}
