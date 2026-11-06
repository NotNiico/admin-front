import { useState, type ReactNode } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Dialog,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import CardForm from "./CardForm";
import TestCards from "./TestCards";
import type { CardPayload } from "../services/subscriptionEndpoints";
import { serverMessage } from "../utils/apiError";

interface PaymentDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  submitLabel: string;
  onClose: () => void;
  onSubmit: (card: CardPayload) => Promise<void>;
}

export default function PaymentDialog({ open, title, description, submitLabel, onClose, onSubmit }: PaymentDialogProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    if (submitting) return;
    setError(null);
    onClose();
  };

  const submit = async (card: CardPayload) => {
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(card);
      setSubmitting(false);
      onClose();
    } catch (err) {
      setError(serverMessage(err) ?? "No se pudo procesar el pago. Intentá nuevamente en unos minutos.");
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary" component="div">
            {description}
          </Typography>
          <Alert severity="info">Pago de prueba: no se realiza ningún cargo. Podés usar cualquier número de tarjeta válido.</Alert>
          {open && <CardForm submitLabel={submitLabel} submitting={submitting} error={error} onSubmit={submit} />}
          {import.meta.env.DEV && (
            <Accordion disableGutters variant="outlined">
              <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                <Typography variant="body2">Tarjetas de prueba</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <TestCards />
              </AccordionDetails>
            </Accordion>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
