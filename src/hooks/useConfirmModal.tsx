import { useState } from "react";
import { serverLink, serverMessage } from "../utils/apiError";
import type { FeedbackLink } from "./useSnackbar";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";

export type ConfirmInputConfig = {
  label: string;
  placeholder?: string;
  maxLength?: number;
  multiline?: boolean;
  rows?: number;
};

export type ConfirmSecondaryAction = {
  label: string;
  onAction: (inputValue?: string) => Promise<void>;
  successMessage?: string;
  errorMessage?: string;
};

export type ConfirmConfig = {
  title: string;
  description: string;
  confirmLabel?: string;
  confirmColor?: "error" | "warning" | "primary";
  input?: ConfirmInputConfig;
  onConfirm: (inputValue?: string) => Promise<void>;
  successMessage?: string;
  errorMessage?: string;
  secondaryAction?: ConfirmSecondaryAction;
};

export function useConfirmModal(
  onFeedback?: (message: string, severity: "success" | "error", link?: FeedbackLink) => void,
) {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<ConfirmConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const open = (conf: ConfirmConfig) => {
    setConfig(conf);
    setInputValue("");
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setLoading(false);
  };

  const run = async (
    action: (inputValue?: string) => Promise<void>,
    successMessage: string | undefined,
    errorMessage: string | undefined,
  ) => {
    setLoading(true);
    try {
      const trimmed = inputValue.trim();
      await action(trimmed === "" ? undefined : trimmed);
      onFeedback?.(successMessage ?? "Acción completada", "success");
      close();
    } catch (err) {
      onFeedback?.(serverMessage(err) ?? errorMessage ?? "Error al ejecutar la acción", "error", serverLink(err));
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!config) return;
    run(config.onConfirm, config.successMessage, config.errorMessage);
  };

  const handleSecondary = () => {
    const secondary = config?.secondaryAction;
    if (!secondary) return;
    run(secondary.onAction, secondary.successMessage, secondary.errorMessage);
  };

  const Modal = (
    <Dialog open={isOpen} onClose={close} maxWidth="xs" fullWidth>
      <DialogTitle>{config?.title}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {config?.description}
        </Typography>
        {config?.input && (
          <TextField
            fullWidth
            size="small"
            label={config.input.label}
            placeholder={config.input.placeholder}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={loading}
            multiline={config.input.multiline}
            rows={config.input.rows}
            slotProps={{ htmlInput: { maxLength: config.input.maxLength } }}
            sx={{ mt: 2 }}
          />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={close} disabled={loading}>
          Cancelar
        </Button>
        {config?.secondaryAction && (
          <Button variant="danger" disabled={loading} onClick={handleSecondary}>
            {config.secondaryAction.label}
          </Button>
        )}
        <Button
          variant="contained"
          color={config?.confirmColor ?? "error"}
          loading={loading}
          onClick={handleConfirm}
        >
          {config?.confirmLabel ?? "Confirmar"}
        </Button>
      </DialogActions>
    </Dialog>
  );

  return { open, Modal };
}
