import { useState } from "react";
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

export type ConfirmConfig = {
  title: string;
  description: string;
  confirmLabel?: string;
  confirmColor?: "error" | "warning" | "primary";
  input?: ConfirmInputConfig;
  onConfirm: (inputValue?: string) => Promise<void>;
  successMessage?: string;
  errorMessage?: string;
};

export function useConfirmModal(
  onFeedback?: (message: string, severity: "success" | "error") => void,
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

  const handleConfirm = async () => {
    if (!config) return;
    setLoading(true);
    try {
      const trimmed = inputValue.trim();
      await config.onConfirm(trimmed === "" ? undefined : trimmed);
      onFeedback?.(config.successMessage ?? "Acción completada", "success");
      close();
    } catch {
      onFeedback?.(
        config.errorMessage ?? "Error al ejecutar la acción",
        "error",
      );
      setLoading(false);
    }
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
