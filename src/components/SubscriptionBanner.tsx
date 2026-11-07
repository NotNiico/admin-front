import { Link as RouterLink, useLocation } from "react-router-dom";
import { Alert, Button } from "@mui/material";
import { useAuth } from "../context/auth";
import { useOrganizationTimeZone } from "../hooks/useOrganizationTimeZone";
import type { SubscriptionStatusDto } from "../services/subscriptionEndpoints";
import { formatLongDate } from "../utils/earnings";

const TRIAL_NOTICE_DAYS = 7;

function bannerFor(s: SubscriptionStatusDto, timeZone: string): { severity: "info" | "warning" | "error"; text: string } | null {
  switch (s.status) {
    case "Trial": {
      if (!s.trialEndsAt) return null;
      const daysLeft = (new Date(s.trialEndsAt).getTime() - Date.now()) / 86_400_000;
      if (daysLeft > TRIAL_NOTICE_DAYS) return null;
      return {
        severity: "info",
        text: `La prueba termina el ${formatLongDate(s.trialEndsAt, timeZone)}. Podés elegir un plan desde Mi plan.`,
      };
    }
    case "PastDue":
      return {
        severity: "warning",
        text: s.suspendsAt
          ? `No se pudo cobrar el plan ${s.planName}. Hay tiempo hasta el ${formatLongDate(s.suspendsAt, timeZone)} para pagarlo; después la cuenta queda suspendida.`
          : `No se pudo cobrar el plan ${s.planName}.`,
      };
    case "Suspended":
      return {
        severity: "error",
        text: "La suscripción está suspendida: no se pueden crear ni modificar datos y los espacios de coworking no se muestran en la web pública.",
      };
    case "Cancelled":
      return {
        severity: "error",
        text: "La suscripción está cancelada: no se pueden crear ni modificar datos.",
      };
    default:
      return null;
  }
}

export default function SubscriptionBanner() {
  const { user, isAdmin } = useAuth();
  const { pathname } = useLocation();
  const timeZone = useOrganizationTimeZone();

  if (!isAdmin() || !user?.subscription) return null;
  const banner = bannerFor(user.subscription, timeZone);
  if (!banner) return null;

  return (
    <Alert
      severity={banner.severity}
      square
      action={
        pathname !== "/mi-plan" && (
          <Button component={RouterLink} to="/mi-plan" color="inherit" size="small">
            Ir a Mi plan
          </Button>
        )
      }
    >
      {banner.text}
    </Alert>
  );
}
