import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@mui/material";
import PaymentDialog from "./PaymentDialog";
import {
  changePlan,
  type CardPayload,
  type PlanDto,
  type SubscriptionDto,
} from "../services/subscriptionEndpoints";
import { serverMessage } from "../utils/apiError";
import { formatPesos } from "../utils/coworkingRates";
import { formatLongDate } from "../utils/earnings";
import { planChangeOutcome, planPriceText, type PlanChangeOutcome } from "../utils/subscriptions";

interface ChangePlanDialogProps {
  open: boolean;
  subscription: SubscriptionDto;
  plans: PlanDto[];
  timeZone: string;
  onClose: () => void;
  onChanged: (updated: SubscriptionDto, message: string) => void;
}

function outcomeText(outcome: PlanChangeOutcome, s: SubscriptionDto, plan: PlanDto, timeZone: string): string {
  const periodEnd = formatLongDate(s.currentPeriodEnd, timeZone);
  switch (outcome.kind) {
    case "same":
      return `Ya tenés el plan ${plan.name}.`;
    case "undoScheduled":
      return `Se deshace el cambio programado y seguís con ${plan.name} después del ${periodEnd}.`;
    case "blocked":
      return outcome.reason;
    case "upgrade":
      return `El cambio se aplica en el momento. Se cobran ${formatPesos(outcome.amount)} por la diferencia hasta el ${periodEnd}; después, ${planPriceText(plan)}.`;
    case "downgrade":
      return `Seguís con ${s.planName} hasta el ${periodEnd} y ese día pasás a ${plan.name} (${planPriceText(plan)}). No se cobra nada ahora.`;
    case "activate":
      return `Se cobran ${formatPesos(outcome.amount)} y el período de un mes empieza hoy.`;
  }
}

const charge = (outcome: PlanChangeOutcome) =>
  outcome.kind === "upgrade" || outcome.kind === "activate" ? outcome.amount : 0;

export default function ChangePlanDialog({ open, subscription, plans, timeZone, onClose, onChanged }: ChangePlanDialogProps) {
  const [planId, setPlanId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const selected = plans.find((p) => p.id === planId) ?? null;
  const outcome = selected ? planChangeOutcome(subscription, selected) : null;
  const amount = outcome ? charge(outcome) : 0;
  const card = subscription.card;

  const close = () => {
    if (submitting) return;
    setPlanId(null);
    setError(null);
    onClose();
  };

  const successMessage = (o: PlanChangeOutcome, plan: PlanDto) =>
    o.kind === "downgrade"
      ? `Tu plan pasa a ${plan.name} el ${formatLongDate(subscription.currentPeriodEnd, timeZone)}`
      : o.kind === "undoScheduled"
        ? "Se deshizo el cambio programado"
        : `Tu plan ahora es ${plan.name}`;

  const submit = async (newCard: CardPayload | null) => {
    if (!selected || !outcome) return;
    const updated = await changePlan(selected.id, newCard);
    onChanged(updated, successMessage(outcome, selected));
    setPlanId(null);
    setError(null);
  };

  const confirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await submit(null);
      onClose();
    } catch (err) {
      setError(serverMessage(err) ?? "No se pudo cambiar el plan. Intentá nuevamente en unos minutos.");
    } finally {
      setSubmitting(false);
    }
  };

  const disabled = !outcome || outcome.kind === "same" || outcome.kind === "blocked";
  const needsNewCard = amount > 0 && !card;

  return (
    <>
      <Dialog open={open && !paying} onClose={close} maxWidth="sm" fullWidth>
        <DialogTitle>Cambiar plan</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <RadioGroup value={planId ?? ""} onChange={(e) => setPlanId(Number(e.target.value))}>
              {plans.map((p) => (
                <FormControlLabel
                  key={p.id}
                  value={p.id}
                  control={<Radio />}
                  label={
                    <Typography variant="body2">
                      <strong>{p.name}</strong> · {planPriceText(p)}
                      {p.id === subscription.planId ? " · tu plan actual" : ""}
                    </Typography>
                  }
                />
              ))}
            </RadioGroup>

            {selected && outcome && (
              <Alert severity={outcome.kind === "blocked" ? "warning" : "info"}>
                {outcomeText(outcome, subscription, selected, timeZone)}
              </Alert>
            )}
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={close} disabled={submitting}>
            Cancelar
          </Button>
          {amount > 0 && card && (
            <Button onClick={() => setPaying(true)} disabled={disabled || submitting}>
              Usar otra tarjeta
            </Button>
          )}
          <Button
            variant="contained"
            disabled={disabled}
            loading={submitting}
            onClick={needsNewCard ? () => setPaying(true) : confirm}
          >
            {needsNewCard
              ? "Continuar al pago"
              : amount > 0
                ? `Pagar ${formatPesos(amount)} con ${card!.brand} ···· ${card!.last4}`
                : "Confirmar"}
          </Button>
        </DialogActions>
      </Dialog>

      <PaymentDialog
        open={paying}
        title={selected ? `Pasar al plan ${selected.name}` : "Pago"}
        description={selected && outcome ? outcomeText(outcome, subscription, selected, timeZone) : null}
        submitLabel={`Pagar ${formatPesos(amount)}`}
        onClose={() => setPaying(false)}
        onSubmit={async (newCard) => {
          await submit(newCard);
          onClose();
        }}
      />
    </>
  );
}
