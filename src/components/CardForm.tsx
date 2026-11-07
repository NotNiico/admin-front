import { useState, type FormEvent } from "react";
import { Alert, Button, Grid, InputAdornment, Stack, TextField } from "@mui/material";
import type { CardPayload } from "../services/subscriptionEndpoints";
import CardBrandLogo from "./CardBrandLogo";
import {
  EMPTY_CARD,
  cardPayload,
  detectCard,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  validateCard,
  type CardErrors,
  type CardFields,
} from "../utils/card";

interface CardFormProps {
  submitLabel: string;
  submitting: boolean;
  error: string | null;
  onSubmit: (card: CardPayload) => void;
}

export default function CardForm({ submitLabel, submitting, error, onSubmit }: CardFormProps) {
  const [fields, setFields] = useState<CardFields>(EMPTY_CARD);
  const [errors, setErrors] = useState<CardErrors>({});
  const detected = detectCard(fields.number);

  const update = (key: keyof CardFields, value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateCard(fields);
    setErrors(found);
    const card = cardPayload(fields);
    if (Object.values(found).some(Boolean) || !card) return;
    onSubmit(card);
  };

  return (
    <Stack component="form" onSubmit={submit} spacing={2} noValidate aria-busy={submitting}>
      <TextField
        label="Número de la tarjeta"
        size="small"
        autoComplete="cc-number"
        inputMode="numeric"
        value={fields.number}
        onChange={(e) => {
          const digits = digitsOnly(e.target.value);
          const next = detectCard(digits);
          update("number", formatCardNumber(digits.slice(0, next.maxLength), next.gaps));
        }}
        error={Boolean(errors.number)}
        helperText={errors.number}
        disabled={submitting}
        required
        fullWidth
        slotProps={{
          input: {
            endAdornment: detected.brand && (
              <InputAdornment position="end">
                <CardBrandLogo brand={detected.brand} width={32} />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        label="Nombre del titular"
        size="small"
        autoComplete="cc-name"
        value={fields.holder}
        onChange={(e) => update("holder", e.target.value)}
        error={Boolean(errors.holder)}
        helperText={errors.holder}
        disabled={submitting}
        required
        fullWidth
      />

      <Grid container spacing={2}>
        <Grid size={6}>
          <TextField
            label="Vencimiento"
            size="small"
            placeholder="MM/AA"
            autoComplete="cc-exp"
            inputMode="numeric"
            value={fields.expiry}
            onChange={(e) => update("expiry", formatExpiry(e.target.value))}
            error={Boolean(errors.expiry)}
            helperText={errors.expiry}
            disabled={submitting}
            required
            fullWidth
          />
        </Grid>
        <Grid size={6}>
          <TextField
            label="Código de seguridad"
            size="small"
            type="password"
            autoComplete="cc-csc"
            inputMode="numeric"
            value={fields.cvv}
            onChange={(e) => update("cvv", digitsOnly(e.target.value).slice(0, detected.cvvSize))}
            error={Boolean(errors.cvv)}
            helperText={errors.cvv}
            disabled={submitting}
            required
            fullWidth
          />
        </Grid>
      </Grid>

      {error && <Alert severity="error">{error}</Alert>}

      <Button type="submit" variant="contained" fullWidth loading={submitting}>
        {submitting ? "Procesando…" : submitLabel}
      </Button>
    </Stack>
  );
}
