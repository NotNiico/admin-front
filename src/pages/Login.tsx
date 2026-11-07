import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { Alert, Button, Link, Stack, Typography } from "@mui/material";
import AuthLayout from "../components/AuthLayout";
import LabeledField from "../components/LabeledField";
import axios from "axios";
import { InvalidCredentialsError, useAuth } from "../context/auth";

// Development-only quick logins
const DEV_ACCOUNTS = [
  { label: "SuperAdmin", email: "superadmin@optimeet.com", password: "12345678" },
  { label: "Admin Optimeet", email: "admin@optimeet.com", password: "123456" },
  { label: "Admin Bookly", email: "admin@bookly.com", password: "123456" },
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setLoading(true);
    setError("");
    try {
      const { mustChangePassword, role } = await login(loginEmail, loginPassword);
      if (mustChangePassword) {
        navigate("/change-password");
        return;
      }
      navigate(role === "SuperAdmin" ? "/super-admin" : "/calendario");
    } catch (err) {
      if (err instanceof InvalidCredentialsError || (axios.isAxiosError(err) && err.response?.status === 401))
        setError("Credenciales incorrectas. Verificá tu email y contraseña.");
      else if (axios.isAxiosError(err) && err.response?.status === 429)
        setError(err.response.data?.message ?? "Hubo demasiados intentos seguidos. Podés volver a intentar en unos minutos.");
      else setError("No se pudo iniciar sesión. Intentá nuevamente en unos minutos.");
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

  return (
    <AuthLayout>
      <Typography sx={{ mb: 1 }}>Ingresá a tu panel de administración</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        El panel es solo para administradores. Si sos empleado, ingresá desde la app móvil de Optimeet.
      </Typography>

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
        onKeyDown={(e) => e.key === "Enter" && handleLogin()}
      />

      <LabeledField
        label="Contraseña"
        type="password"
        placeholder="••••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleLogin()}
      />

      <Button
        fullWidth
        variant="contained"
        onClick={handleLogin}
        loading={loading}
        sx={{ mb: 2 }}
      >
        Iniciar sesión
      </Button>

      <Stack spacing={1} sx={{ alignItems: "center" }}>
        <Link component={RouterLink} to="/forgot-password">
          ¿Olvidaste tu contraseña?
        </Link>
        <Typography variant="body2" color="text.secondary">
          ¿Tu empresa todavía no usa Optimeet?{" "}
          <Link component={RouterLink} to="/empezar">
            Probalo gratis
          </Link>
        </Typography>
      </Stack>

      {import.meta.env.DEV && (
        <Alert severity="warning" icon={false} sx={{ mt: 3 }}>
          <Typography variant="sectionLabel" sx={{ display: "block", mb: 1 }}>
            Acceso rápido · solo desarrollo
          </Typography>
          <Stack direction="row" spacing={1}>
            {DEV_ACCOUNTS.map((account) => (
              <Button
                key={account.email}
                variant="soft"
                color="warning"
                disabled={loading}
                onClick={() => performLogin(account.email, account.password)}
                sx={{ flex: 1, whiteSpace: "nowrap" }}
              >
                {account.label}
              </Button>
            ))}
          </Stack>
        </Alert>
      )}
    </AuthLayout>
  );
}
