import { useState } from "react";
import { Alert, Snackbar as MuiSnackbar } from "@mui/material";

export function useSnackbar() {
  const [state, setState] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });

  const show = (message: string, severity: "success" | "error") =>
    setState({ open: true, message, severity });

  const close = () => setState((s) => ({ ...s, open: false }));

  const Snackbar = (
    <MuiSnackbar
      open={state.open}
      autoHideDuration={3000}
      onClose={close}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    >
      <Alert severity={state.severity} onClose={close} sx={{ width: "100%" }}>
        {state.message}
      </Alert>
    </MuiSnackbar>
  );

  return { show, Snackbar };
}
