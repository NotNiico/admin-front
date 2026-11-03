import { useCallback, useEffect, useState } from "react";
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
  Typography,
} from "@mui/material";
import AdminLayout from "../components/AdminLayout";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/Badge";
import DetailSections, { type DetailRow } from "../components/DetailSections";
import PlanComparison from "../components/PlanComparison";
import PlanUsage from "../components/PlanUsage";
import { useOrganizationTimeZone } from "../hooks/useOrganizationTimeZone";
import { useSnackbar } from "../hooks/useSnackbar";
import {
  getMyPlans,
  getMySubscription,
  type PlanDto,
  type SubscriptionDto,
} from "../services/subscriptionEndpoints";
import { formatDateTime, formatLongDate } from "../utils/earnings";
import { eventText, priceText, subscriptionLabel } from "../utils/subscriptions";
import { SUPPORT_EMAIL } from "../utils/support";

function planRows(s: SubscriptionDto, timeZone: string): DetailRow[] {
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

export default function MyPlan() {
  const snackbar = useSnackbar();
  const { show } = snackbar;
  const timeZone = useOrganizationTimeZone();
  const [subscription, setSubscription] = useState<SubscriptionDto | null>(null);
  const [plans, setPlans] = useState<PlanDto[]>([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      try {
        const [data, catalog] = await Promise.all([getMySubscription(), getMyPlans()]);
        if (ignore) return;
        setSubscription(data);
        setPlans(catalog);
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

  const limitWarning = subscription ? atLimitText(subscription) : null;

  return (
    <AdminLayout>
      <PageHeader title="Mi plan" subtitle="El plan de tu organización, lo que incluye y cuánto estás usando">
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
            <DetailSections sections={[{ title: "Plan", rows: planRows(subscription, timeZone) }]} />

            <Stack spacing={1.5}>
              <Typography variant="sectionLabel">Uso</Typography>
              <PlanUsage usage={subscription.usage} />
              {limitWarning && <Alert severity="warning">{limitWarning}</Alert>}
            </Stack>

            {plans.length > 0 && (
              <Stack spacing={1.5}>
                <Typography variant="sectionLabel">Planes</Typography>
                <PlanComparison plans={plans} currentPlanId={subscription.planId} />
                <Alert severity="info">
                  Para cambiar de plan, escribinos a <Link href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</Link>.
                </Alert>
              </Stack>
            )}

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

      {snackbar.Snackbar}
    </AdminLayout>
  );
}
