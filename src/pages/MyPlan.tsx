import { useCallback, useEffect, useState, type ReactNode } from "react";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Link,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import DetailSections, { type DetailRow } from "../components/DetailSections";
import PlanComparison from "../components/PlanComparison";
import PlanUsage from "../components/PlanUsage";
import ChangePlanDialog from "../components/ChangePlanDialog";
import FirstSteps from "../components/FirstSteps";
import PaymentDialog from "../components/PaymentDialog";
import TableState from "../components/TableState";
import { useAuth } from "../context/auth";
import { useConfirmModal } from "../hooks/useConfirmModal";
import { useOrganizationTimeZone } from "../hooks/useOrganizationTimeZone";
import { useSnackbar } from "../hooks/useSnackbar";
import {
  changePlan,
  getMyInvoices,
  getMyPlans,
  getMySubscription,
  paySubscription,
  setCancellation,
  updateCard,
  type CardPayload,
  type InvoiceDto,
  type PlanDto,
  type SubscriptionDto,
} from "../services/subscriptionEndpoints";
import { serverMessage } from "../utils/apiError";
import { formatPesos } from "../utils/coworkingRates";
import { formatDateTime, formatLongDate } from "../utils/earnings";
import {
  INVOICE_KIND_LABEL,
  INVOICE_STATUS_LABEL,
  eventText,
  invoiceCardText,
  priceText,
  showFirstSteps,
  subscriptionLabel,
} from "../utils/subscriptions";
import { SUPPORT_EMAIL } from "../utils/support";

const INVOICE_COLUMNS = ["Nº", "Concepto", "Período", "Monto", "Estado", "Pago"];

type PaymentMode = "pay" | "card" | null;

function planRows(s: SubscriptionDto, plans: PlanDto[], timeZone: string): DetailRow[] {
  const rows: DetailRow[] = [
    {
      label: "Plan",
      value: (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "flex-end" }}>
          <span>{s.planName}</span>
          <StatusBadge label={subscriptionLabel(s)} />
        </Stack>
      ),
    },
    { label: "Precio", value: s.status === "Trial" ? "Sin cargo durante la prueba" : priceText(s) },
  ];
  if (s.status === "Trial" && s.trialEndsAt)
    rows.push({ label: "La prueba termina", value: formatLongDate(s.trialEndsAt, timeZone) });
  if (s.nextPlanName) rows.push({ label: "Después pasa al plan", value: s.nextPlanName });

  if (s.status === "Active" && !s.isComplimentary && !s.cancelAtPeriodEnd) {
    const next = plans.find((p) => p.name === s.pendingPlanName);
    const amount = next ? next.monthlyPrice : s.monthlyPrice;
    rows.push({ label: "Próximo cobro", value: `${formatPesos(amount)} el ${formatLongDate(s.currentPeriodEnd, timeZone)}` });
  }

  rows.push({ label: "Tarjeta", value: s.card ? `${s.card.brand} ···· ${s.card.last4}` : "Sin tarjeta registrada" });
  return rows;
}

const atLimitText = (s: SubscriptionDto): string | null => {
  const reached = [
    s.usage.spaces.atLimit && "espacios",
    s.usage.resources.atLimit && "recursos",
    s.usage.users.atLimit && "usuarios",
  ].filter(Boolean);
  if (reached.length === 0) return null;
  const list = reached.length > 1 ? `${reached.slice(0, -1).join(", ")} y ${reached.at(-1)}` : reached[0];
  return `Llegaste al límite de ${list} del plan ${s.planName}: no se pueden sumar más hasta liberar lugar o cambiar de plan.`;
};

interface Notice {
  severity: "info" | "warning" | "error";
  text: ReactNode;
  actions?: ReactNode;
}

export default function MyPlan() {
  const snackbar = useSnackbar();
  const { show } = snackbar;
  const { refreshUser } = useAuth();
  const timeZone = useOrganizationTimeZone();
  const [subscription, setSubscription] = useState<SubscriptionDto | null>(null);
  const [plans, setPlans] = useState<PlanDto[]>([]);
  const [invoices, setInvoices] = useState<InvoiceDto[]>([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [changingPlan, setChangingPlan] = useState(false);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(null);
  const [busy, setBusy] = useState(false);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const confirmModal = useConfirmModal(show);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      try {
        const [data, catalog, history] = await Promise.all([getMySubscription(), getMyPlans(), getMyInvoices()]);
        if (ignore) return;
        setSubscription(data);
        setPlans(catalog);
        setInvoices(history);
        setFailed(false);
      } catch {
        if (!ignore) {
          setFailed(true);
          show("Error al cargar el plan", "error");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [reloadKey, show]);

  const applied = useCallback(
    (updated: SubscriptionDto, message: string) => {
      setSubscription(updated);
      show(message, "success");
      reload();
      refreshUser().catch(() => undefined);
    },
    [show, reload, refreshUser],
  );

  const run = async (action: () => Promise<SubscriptionDto>, message: string) => {
    setBusy(true);
    try {
      applied(await action(), message);
    } catch (err) {
      show(serverMessage(err) ?? "No se pudo completar la operación. Intentá nuevamente en unos minutos.", "error");
    } finally {
      setBusy(false);
    }
  };

  const paidPlans = plans.filter((p) => p.trialDays === null);
  const limitWarning = subscription ? atLimitText(subscription) : null;

  const payWithSavedCard = (s: SubscriptionDto) => (
    <Button color="inherit" size="small" loading={busy} onClick={() => run(() => paySubscription(null, null), "Pago registrado")}>
      Pagar con {s.card!.brand} ···· {s.card!.last4}
    </Button>
  );

  const notices = (s: SubscriptionDto): Notice[] => {
    const list: Notice[] = [];
    const periodEnd = formatLongDate(s.currentPeriodEnd, timeZone);

    if (s.isComplimentary)
      list.push({
        severity: "info",
        text: (
          <>
            Tu plan es de cortesía y lo administra Optimeet. Para cambiarlo, escribinos a{" "}
            <Link href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</Link>.
          </>
        ),
      });

    if (s.status === "Trial")
      list.push({
        severity: "info",
        text: `Estás en la prueba gratuita${s.trialEndsAt ? ` hasta el ${formatLongDate(s.trialEndsAt, timeZone)}` : ""}${
          s.nextPlanName ? `; después pasás al plan ${s.nextPlanName}` : ""
        }. Podés contratar un plan cuando quieras.`,
        actions: (
          <Button color="inherit" size="small" onClick={() => setChangingPlan(true)}>
            Elegir plan
          </Button>
        ),
      });

    if (s.status === "PastDue" && s.pendingInvoice) {
      const i = s.pendingInvoice;
      list.push({
        severity: "warning",
        text: `No se pudo cobrar la factura Nº ${i.number} de ${formatPesos(i.amount)}${
          i.failureMessage ? ` (${i.failureMessage.replace(/\.$/, "")})` : ""
        }. Hay tiempo hasta el ${formatLongDate(i.suspendsAt, timeZone)} para pagarla; después la cuenta queda suspendida.`,
        actions: (
          <Stack direction="row" spacing={1}>
            {s.card && payWithSavedCard(s)}
            <Button color="inherit" size="small" onClick={() => setPaymentMode("pay")}>
              {s.card ? "Pagar con otra tarjeta" : "Pagar"}
            </Button>
          </Stack>
        ),
      });
    }

    if (s.status === "Suspended" || s.status === "Cancelled")
      list.push({
        severity: "error",
        text:
          s.status === "Suspended"
            ? `La suscripción está suspendida: no se pueden crear ni modificar datos. Para reactivarla, se cobra el plan ${s.planName} (${priceText(s)}) y el período empieza hoy.`
            : "La suscripción está cancelada: no se pueden crear ni modificar datos. Para volver a usar Optimeet, elegí un plan.",
        actions: (
          <Stack direction="row" spacing={1}>
            {s.status === "Suspended" && s.card && payWithSavedCard(s)}
            {s.status === "Suspended" && (
              <Button color="inherit" size="small" onClick={() => setPaymentMode("pay")}>
                {s.card ? "Pagar con otra tarjeta" : "Pagar"}
              </Button>
            )}
            <Button color="inherit" size="small" onClick={() => setChangingPlan(true)}>
              {s.status === "Suspended" ? "Elegir otro plan" : "Elegir plan"}
            </Button>
          </Stack>
        ),
      });

    if (s.pendingPlanName)
      list.push({
        severity: "info",
        text: `Tu plan pasa a ${s.pendingPlanName} el ${periodEnd}. Hasta entonces seguís con ${s.planName}.`,
        actions: (
          <Button
            color="inherit"
            size="small"
            loading={busy}
            onClick={() => run(() => changePlan(s.planId, null), "Se deshizo el cambio programado")}
          >
            Deshacer
          </Button>
        ),
      });

    if (s.cancelAtPeriodEnd)
      list.push({
        severity: "warning",
        text: `La suscripción se cancela el ${periodEnd}. Hasta entonces todo sigue funcionando.`,
        actions: (
          <Button color="inherit" size="small" loading={busy} onClick={() => run(() => setCancellation(false), "Se deshizo la cancelación")}>
            Deshacer
          </Button>
        ),
      });

    return list;
  };

  const askCancel = (s: SubscriptionDto) =>
    confirmModal.open({
      title: "Cancelar suscripción",
      description: `La suscripción sigue activa hasta el ${formatLongDate(s.currentPeriodEnd, timeZone)} y ese día se cancela: no se van a poder crear ni modificar datos, y los espacios de coworking dejan de mostrarse. Se puede deshacer hasta esa fecha.`,
      confirmLabel: "Cancelar suscripción",
      onConfirm: async () => {
        applied(await setCancellation(true), "La cancelación quedó programada");
      },
      errorMessage: "No se pudo cancelar la suscripción",
    });

  const submitPayment = async (card: CardPayload) => {
    const updated =
      paymentMode === "card" ? await updateCard(card) : await paySubscription(null, card);
    applied(updated, paymentMode === "card" ? "Tarjeta actualizada" : "Pago registrado");
  };

  const canManage = subscription && !subscription.isComplimentary;

  return (
    <AdminLayout>
      <PageHeader title="Mi plan" subtitle="El plan de tu organización, lo que incluye, cuánto estás usando y tus pagos">
        <Button
          variant="brand"
          onClick={reload}
          loading={loading}
          startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />}
        >
          Recargar
        </Button>
      </PageHeader>
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        {!subscription ? (
          !failed && <CircularProgress size={24} />
        ) : (
          <Stack spacing={3} sx={{ maxWidth: 880 }}>
            {notices(subscription).map((n, index) => (
              <Alert key={index} severity={n.severity} action={n.actions}>
                {n.text}
              </Alert>
            ))}

            {showFirstSteps(subscription) && (
              <FirstSteps subscription={subscription} onChoosePlan={() => setChangingPlan(true)} />
            )}

            <DetailSections sections={[{ title: "Plan", rows: planRows(subscription, plans, timeZone) }]} />

            {canManage && (
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                <Button variant="contained" onClick={() => setChangingPlan(true)}>
                  Cambiar plan
                </Button>
                <Button variant="outlined" onClick={() => setPaymentMode("card")}>
                  {subscription.card ? "Cambiar tarjeta" : "Cargar tarjeta"}
                </Button>
                {subscription.status === "Active" && !subscription.cancelAtPeriodEnd && (
                  <Button variant="outlined" color="error" onClick={() => askCancel(subscription)}>
                    Cancelar suscripción
                  </Button>
                )}
              </Stack>
            )}

            <Stack spacing={1.5}>
              <Typography variant="sectionLabel">Uso</Typography>
              <PlanUsage usage={subscription.usage} />
              {limitWarning && <Alert severity="warning">{limitWarning}</Alert>}
            </Stack>

            {plans.length > 0 && (
              <Stack spacing={1.5}>
                <Typography variant="sectionLabel">Planes</Typography>
                <PlanComparison plans={plans} currentPlanId={subscription.planId} />
              </Stack>
            )}

            <Stack spacing={1.5}>
              <Typography variant="sectionLabel">Facturas</Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {INVOICE_COLUMNS.map((col) => (
                        <TableCell key={col} sx={{ whiteSpace: "nowrap" }}>
                          {col}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableState
                      loading={false}
                      isEmpty={invoices.length === 0}
                      columns={INVOICE_COLUMNS.length}
                      emptyMessage="Todavía no hay facturas"
                    >
                      {invoices.map((i) => (
                        <TableRow key={i.id}>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>{i.number}</TableCell>
                          <TableCell>
                            {INVOICE_KIND_LABEL[i.kind]} · {i.planName}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            {formatLongDate(i.periodStart, timeZone)} al {formatLongDate(i.periodEnd, timeZone)}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>{formatPesos(i.amount)}</TableCell>
                          <TableCell>
                            <StatusBadge label={INVOICE_STATUS_LABEL[i.status]} />
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap", color: "text.secondary" }}>
                            {i.status === "Paid" ? invoiceCardText(i) : (i.failureMessage ?? "—")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableState>
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>

            {subscription.events.length > 0 && (
              <Stack spacing={1.5}>
                <Typography variant="sectionLabel">Historial</Typography>
                <Paper>
                  <List dense disablePadding>
                    {subscription.events.map((e, index) => (
                      <ListItem key={`${e.createdAt}-${index}`} divider={index < subscription.events.length - 1}>
                        <ListItemText primary={eventText(e)} secondary={formatDateTime(e.createdAt, timeZone)} />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </Stack>
            )}
          </Stack>
        )}
      </Box>

      {subscription && (
        <>
          <ChangePlanDialog
            open={changingPlan}
            subscription={subscription}
            plans={paidPlans}
            timeZone={timeZone}
            onClose={() => setChangingPlan(false)}
            onChanged={applied}
          />
          <PaymentDialog
            open={paymentMode !== null}
            title={paymentMode === "card" ? (subscription.card ? "Cambiar tarjeta" : "Cargar tarjeta") : "Pagar"}
            description={
              paymentMode === "card"
                ? subscription.status === "PastDue"
                  ? "La tarjeta queda registrada para los próximos cobros y se usa ahora para pagar la factura pendiente."
                  : "La tarjeta queda registrada para los próximos cobros. No se cobra nada ahora."
                : subscription.pendingInvoice && subscription.status === "PastDue"
                  ? `Se cobran ${formatPesos(subscription.pendingInvoice.amount)} de la factura Nº ${subscription.pendingInvoice.number}. La tarjeta queda registrada para los próximos cobros.`
                  : `Se cobran ${formatPesos(subscription.monthlyPrice)} por el plan ${subscription.planName} y el período empieza hoy.`
            }
            submitLabel={paymentMode === "card" ? "Guardar tarjeta" : "Pagar"}
            onClose={() => setPaymentMode(null)}
            onSubmit={submitPayment}
          />
        </>
      )}

      {confirmModal.Modal}
      {snackbar.Snackbar}
    </AdminLayout>
  );
}
