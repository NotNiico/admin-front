import type {
  PlanDto,
  SubscriptionEventDto,
  SubscriptionStatus,
  SubscriptionSummaryDto,
} from "../services/subscriptionEndpoints";
import { formatPesos } from "./coworkingRates";

export const STATUS_LABEL: Record<SubscriptionStatus, string> = {
  Trial: "Prueba",
  Active: "Activa",
  PastDue: "En mora",
  Suspended: "Suspendida",
  Cancelled: "Cancelada",
};

export const subscriptionLabel = (s: SubscriptionSummaryDto): string =>
  s.isComplimentary && s.status === "Active" ? "Cortesía" : STATUS_LABEL[s.status];

export const limitText = (max: number | null): string => (max === null ? "Sin límite" : String(max));

export const priceText = (s: SubscriptionSummaryDto): string => {
  if (s.isComplimentary) return "Sin cargo";
  const price = `${formatPesos(s.monthlyPrice)} por mes`;
  return s.customMonthlyPrice !== null ? `${price} (precio especial)` : price;
};

export const planPriceText = (plan: PlanDto): string =>
  plan.trialDays !== null ? `Gratis por ${plan.trialDays} días` : `${formatPesos(plan.monthlyPrice)} por mes`;

export const PLAN_FEATURES: { key: "coworkingEnabled" | "checkinEnabled" | "reportsEnabled"; label: string }[] = [
  { key: "coworkingEnabled", label: "Coworking público" },
  { key: "checkinEnabled", label: "Check-in" },
  { key: "reportsEnabled", label: "Reportes de utilización" },
];

export function eventText(e: SubscriptionEventDto): string {
  switch (e.kind) {
    case "Created":
      return `Alta con el plan ${e.toPlanName ?? ""}`.trim();
    case "PlanChanged":
      return `Cambio de plan: ${e.fromPlanName} → ${e.toPlanName}`;
    case "PlanScheduled":
      return `Cambio programado a ${e.toPlanName}`;
    case "TrialExtended":
      return "Prueba extendida";
    case "Renewed":
      return `Plan ${e.toPlanName ?? ""} renovado`.trim();
    case "PaymentFailed":
      return "Pago no realizado";
    case "Suspended":
      return "Suscripción suspendida";
    case "Reactivated":
      return "Suscripción reactivada";
    case "Cancelled":
      return "Suscripción cancelada";
    default:
      return e.kind;
  }
}

export function parseLimit(value: string | number | boolean): number | null {
  const text = String(value).trim();
  return text === "" ? null : Number(text);
}

export function limitError(value: string | number | boolean, min: number): string | undefined {
  const text = String(value).trim();
  if (text === "") return undefined;
  const n = Number(text);
  if (!Number.isInteger(n) || n < min) return `Un número entero desde ${min}, o vacío para sin límite`;
  return undefined;
}

export function wholePesosError(value: string | number | boolean, required: boolean): string | undefined {
  const text = String(value).trim();
  if (text === "") return required ? "Requerido" : undefined;
  const n = Number(text);
  if (!Number.isInteger(n) || n < 0) return "Un monto en pesos enteros, sin centavos";
  return undefined;
}
