import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Grid,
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
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { useSearchParams } from "react-router-dom";
import DateRangeFilter from "./DateRangeFilter";
import StatCard from "./StatCard";
import StatusBadge from "./Badge";
import TableState from "./TableState";
import TableProgressBar from "./TableProgressBar";
import { MIN_PROGRESS_MS } from "../hooks/useFilteredTable";
import { useConfirmModal } from "../hooks/useConfirmModal";
import type { FeedbackSeverity } from "../hooks/useSnackbar";
import {
  getSubscriptionsOverview,
  markInvoicePaid,
  type InvoiceDto,
  type SubscriptionStatus,
  type SubscriptionsOverviewDto,
} from "../services/subscriptionEndpoints";
import { DEFAULT_TIME_ZONE } from "../utils/timeZones";
import {
  currentMonthRange,
  decodePeriod,
  encodePeriod,
  formatAmount,
  formatDateTime,
  formatLongDate,
  periodQuery,
  sameRange,
  type DayRange,
} from "../utils/earnings";
import {
  INVOICE_KIND_LABEL,
  INVOICE_STATUS_LABEL,
  STATUS_LABEL,
  invoiceCardText,
} from "../utils/subscriptions";

const PERIOD_PARAM = "periodo";

const STATUS_ORDER: SubscriptionStatus[] = ["Trial", "Active", "PastDue", "Suspended", "Cancelled"];

const COLUMNS = [
  { label: "Nº" },
  { label: "Organización" },
  { label: "Concepto" },
  { label: "Período" },
  { label: "Monto", align: "right" as const },
  { label: "Estado" },
  { label: "Pago" },
  { label: "Acciones", align: "right" as const },
];

interface SubscriptionsOverviewProps {
  onFeedback: (message: string, severity: FeedbackSeverity) => void;
}

const paymentText = (i: InvoiceDto): string => {
  if (i.status === "Paid")
    return [i.paidAt && formatDateTime(i.paidAt, DEFAULT_TIME_ZONE), invoiceCardText(i)].filter(Boolean).join(" · ");
  if (i.status === "Pending")
    return `${i.attemptCount === 1 ? "1 intento" : `${i.attemptCount} intentos`}${
      i.failureMessage ? ` · ${i.failureMessage.replace(/\.$/, "")}` : ""
    } · suspende el ${formatLongDate(i.suspendsAt, DEFAULT_TIME_ZONE)}`;
  return "—";
};

export default function SubscriptionsOverview({ onFeedback }: SubscriptionsOverviewProps) {
  const [params, setParams] = useSearchParams();
  const periodKey = params.get(PERIOD_PARAM) ?? "";
  const period = decodePeriod(periodKey, DEFAULT_TIME_ZONE);

  const [data, setData] = useState<SubscriptionsOverviewDto | null>(null);
  const [failed, setFailed] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setFetching(true);
      const startedAt = Date.now();
      try {
        const range = decodePeriod(periodKey, DEFAULT_TIME_ZONE);
        const result = await getSubscriptionsOverview(periodQuery(range, DEFAULT_TIME_ZONE));
        if (ignore) return;

        const remaining = MIN_PROGRESS_MS - (Date.now() - startedAt);
        if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        if (ignore) return;

        setData(result);
        setFailed(false);
      } catch {
        if (!ignore) {
          setFailed(true);
          onFeedback("Error al cargar las suscripciones", "error");
        }
      } finally {
        if (!ignore) setFetching(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [periodKey, reloadKey, onFeedback]);

  const changePeriod = (range: DayRange) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (sameRange(range, currentMonthRange(DEFAULT_TIME_ZONE))) next.delete(PERIOD_PARAM);
        else next.set(PERIOD_PARAM, encodePeriod(range));
        return next;
      },
      { replace: true },
    );

  const confirmModal = useConfirmModal(onFeedback);

  const askMarkPaid = (invoice: InvoiceDto) =>
    confirmModal.open({
      title: "Marcar como pagada",
      description: `La factura Nº ${invoice.number} de ${invoice.organizationName ?? "la organización"} por ${formatAmount(invoice.amount)} queda registrada como pagada fuera de la plataforma, sin cobrar la tarjeta. Si la cuenta estaba en mora o suspendida, se reactiva.`,
      confirmLabel: "Marcar como pagada",
      confirmColor: "primary",
      onConfirm: async () => {
        await markInvoicePaid(invoice.id);
        reload();
      },
      successMessage: `Factura Nº ${invoice.number} marcada como pagada`,
      errorMessage: "No se pudo marcar la factura como pagada",
    });

  const loading = data === null && !failed;
  const refreshing = fetching && data !== null;

  const statusSummary = data
    ? STATUS_ORDER.filter((s) => data.byStatus[s] > 0)
        .map((s) => `${data.byStatus[s]} ${STATUS_LABEL[s].toLowerCase()}`)
        .join(" · ") || "Sin suscripciones"
    : "";

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2 }}>
        <Stack direction="row" spacing={1.5} useFlexGap sx={{ alignItems: "center", flexWrap: "wrap" }}>
          <DateRangeFilter value={period} onChange={changePeriod} timeZone={DEFAULT_TIME_ZONE} />
          <Button
            variant="outlined"
            onClick={reload}
            loading={refreshing}
            startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />}
          >
            Recargar
          </Button>
        </Stack>
      </Paper>

      {data && (
        <Grid container spacing={2} sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              label="Ingreso mensual recurrente"
              value={formatAmount(data.monthlyRecurringRevenue)}
              help="Suma del precio mensual de las suscripciones pagas activas o en mora. No incluye las de cortesía ni las pruebas."
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              label="Cobrado en el período"
              value={formatAmount(data.collectedInPeriod)}
              help="Facturas pagadas durante el período, con tarjeta o registradas a mano."
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              label="Pendiente de cobro"
              value={formatAmount(data.outstanding)}
              help="Facturas que todavía no se pudieron cobrar, sin importar el período."
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              label="Suscripciones"
              value={String(STATUS_ORDER.reduce((sum, s) => sum + data.byStatus[s], 0))}
              help={`${statusSummary}. De cortesía: ${data.complimentary}.`}
            />
          </Grid>
        </Grid>
      )}

      <TableContainer
        component={Paper}
        sx={{ opacity: refreshing ? 0.55 : 1, transition: "opacity 150ms ease" }}
      >
        <Table size="small">
          <TableHead>
            <TableRow>
              {COLUMNS.map((col) => (
                <TableCell key={col.label} align={col.align} sx={{ whiteSpace: "nowrap" }}>
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            <TableProgressBar columns={COLUMNS.length} active={refreshing} />
            <TableState
              loading={loading}
              isEmpty={(data?.invoices.length ?? 0) === 0}
              columns={COLUMNS.length}
              emptyMessage="No hay facturas en el período ni pendientes."
              skeletonRows={4}
            >
              {data?.invoices.map((i) => (
                <TableRow key={i.id}>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>{i.number}</TableCell>
                  <TableCell>{i.organizationName}</TableCell>
                  <TableCell>
                    {INVOICE_KIND_LABEL[i.kind]} · {i.planName}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>
                    {formatLongDate(i.periodStart, DEFAULT_TIME_ZONE)} al {formatLongDate(i.periodEnd, DEFAULT_TIME_ZONE)}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {formatAmount(i.amount)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge label={INVOICE_STATUS_LABEL[i.status]} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="metaText" color="text.secondary">
                      {paymentText(i)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {i.status === "Pending" && (
                      <Button variant="outlined" size="small" onClick={() => askMarkPaid(i)}>
                        Marcar como pagada
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableState>
          </TableBody>
        </Table>
      </TableContainer>

      <Typography variant="metaText" color="text.secondary">
        La tabla muestra las facturas emitidas o pagadas en el período y todas las pendientes. Los pagos de
        suscripciones no pasan por las liquidaciones de coworking.
      </Typography>
      {confirmModal.Modal}
    </Stack>
  );
}
