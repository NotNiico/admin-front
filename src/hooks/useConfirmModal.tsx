import { useState } from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography
} from "@mui/material";

export type ConfirmConfig = {
  title: string;
  description: string;
  confirmLabel?: string;
  confirmColor?: "error" | "warning" | "primary";
  onConfirm: () => Promise<void>;
  successMessage?: string;
  errorMessage?: string;
};

export function useConfirmModal(
  onFeedback?: (message: string, severity: "success" | "error") => void,
) {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<ConfirmConfig | null>(null);
  const [loading, setLoading] = useState(false);

  const open = (conf: ConfirmConfig) => {
    setConfig(conf);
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
      await config.onConfirm();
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
      <DialogTitle sx={{ fontSize: 15, fontWeight: 600 }}>
        {config?.title}
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: 13, color: "#4B5563" }}>
          {config?.description}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button size="small" onClick={close} disabled={loading}>
          Cancelar
        </Button>
        <Button
          size="small"
          variant="contained"
          color={config?.confirmColor ?? "error"}
          disabled={loading}
          onClick={handleConfirm}
          startIcon={loading ? <CircularProgress size={14} /> : null}
        >
          {config?.confirmLabel ?? "Confirmar"}
        </Button>
      </DialogActions>
    </Dialog>
  );

  return { open, Modal };
}
