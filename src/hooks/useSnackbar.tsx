import { useCallback, useState } from "react";
import { Alert, Snackbar as MuiSnackbar } from "@mui/material";
import FeedbackMessage from "../components/FeedbackMessage";

export type FeedbackSeverity = "success" | "warning" | "error";

export type FeedbackLink = { text: string; to: string };

export function useSnackbar() {
  const [state, setState] = useState<{
    open: boolean;
    message: string;
    severity: FeedbackSeverity;
    link?: FeedbackLink;
  }>({ open: false, message: "", severity: "success" });

  const show = useCallback(
    (message: string, severity: FeedbackSeverity, link?: FeedbackLink) =>
      setState({ open: true, message, severity, link }),
    [],
  );

  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  const Snackbar = (
    <MuiSnackbar
      open={state.open}
      autoHideDuration={state.link ? 10000 : state.severity === "warning" ? 6000 : 3000}
      onClose={close}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    >
      <Alert severity={state.severity} onClose={close} sx={{ width: "100%" }}>
        <FeedbackMessage message={state.message} link={state.link} />
      </Alert>
    </MuiSnackbar>
  );

  return { show, Snackbar };
}
