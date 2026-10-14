import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { Alert, CircularProgress, Stack, Typography } from "@mui/material";
import axios from "axios";
import AuthLayout from "../components/AuthLayout";
import { confirmEmail } from "../services/authEndpoints";

type Result = { ok: true; email: string } | { ok: false; message: string };

const confirmations = new Map<string, Promise<Result>>();

function confirmOnce(token: string): Promise<Result> {
  let pending = confirmations.get(token);
  if (!pending) {
    pending = confirmEmail(token).then(
      (r): Result => ({ ok: true, email: r.email }),
      (err): Result => ({
        ok: false,
        message:
          (axios.isAxiosError(err) && err.response?.data?.message) ||
          "No se pudo confirmar el email. Intentá nuevamente en unos minutos.",
      }),
    );
    confirmations.set(token, pending);
  }
  return pending;
}

export default function ConfirmEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!token) return;
    let ignore = false;

    const run = async () => {
      const outcome = await confirmOnce(token);
      if (!ignore) setResult(outcome);
    };

    run();
    return () => {
      ignore = true;
    };
  }, [token]);

  if (!token) return <Navigate to="/login" replace />;

  if (!result) {
    return (
      <AuthLayout>
        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
          <CircularProgress size={20} />
          <Typography variant="body2" color="text.secondary">
            Confirmando tu email...
          </Typography>
        </Stack>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      {result.ok ? (
        <Alert severity="success">
          Email confirmado. Desde ahora iniciás sesión con {result.email}, tanto en la app como en el panel.
        </Alert>
      ) : (
        <Alert severity="error">{result.message}</Alert>
      )}
    </AuthLayout>
  );
}
