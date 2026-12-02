import type {
  InvoiceDto,
  InvoiceKind,
  InvoiceStatus,
  PlanDto,
  SubscriptionDto,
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
  { key: "checkinEnabled", label: "Check-in desde la app" },
  { key: "reportsEnabled", label: "Reportes de ocupación" },
];

export const INVOICE_KIND_LABEL: Record<InvoiceKind, string> = {
  Activation: "Alta",
  Renewal: "Renovación",
  Upgrade: "Subida de plan",
};

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  Pending: "Pendiente",
  Paid: "Pagada",
  Void: "Anulada",
};

export const invoiceCardText = (i: InvoiceDto): string | null =>
  i.paidOutOfBand ? "Registrado por Optimeet" : i.cardLast4 ? `${i.cardBrand} ···· ${i.cardLast4}` : null;

export function eventText(e: SubscriptionEventDto): string {
  const base = eventBaseText(e);
  return e.note ? `${base} · ${e.note}` : base;
}

function eventBaseText(e: SubscriptionEventDto): string {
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

export function prorate(currentPrice: number, newPrice: number, periodStart: string, periodEnd: string, now = Date.now()): number {
  const start = new Date(periodStart).getTime();
  const end = new Date(periodEnd).getTime();
  if (newPrice <= currentPrice || now >= end || end <= start) return 0;
  const remaining = end - Math.max(now, start);
  return Math.round(((newPrice - currentPrice) * remaining) / (end - start));
}

export type PlanChangeOutcome =
  | { kind: "same" }
  | { kind: "undoScheduled" }
  | { kind: "blocked"; reason: string }
  | { kind: "upgrade"; amount: number }
  | { kind: "downgrade" }
  | { kind: "activate"; amount: number };

export function planChangeOutcome(s: SubscriptionDto, plan: PlanDto): PlanChangeOutcome {
  if (s.status === "PastDue") return { kind: "blocked", reason: "Hay una factura pendiente: hace falta pagarla antes de cambiar de plan." };
  if (s.status !== "Active") return { kind: "activate", amount: plan.monthlyPrice };
  if (plan.id === s.planId) return s.pendingPlanName ? { kind: "undoScheduled" } : { kind: "same" };
  if (plan.monthlyPrice <= s.monthlyPrice) return { kind: "downgrade" };
  return { kind: "upgrade", amount: prorate(s.monthlyPrice, plan.monthlyPrice, s.currentPeriodStart, s.currentPeriodEnd) };
}

export const showFirstSteps = (s: SubscriptionDto): boolean =>
  s.status === "Trial" && (s.usage.spaces.used === 0 || s.usage.users.used <= 1);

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

export function parseWholePesos(value: string | number | boolean): number | null {
  const text = String(value).trim();
  if (text === "") return null;
  if (/^\d{1,3}(\.\d{3})+$/.test(text)) return Number(text.replaceAll(".", ""));
  return /^\d+$/.test(text) ? Number(text) : NaN;
}

export function wholePesosError(value: string | number | boolean, required: boolean): string | undefined {
  const amount = parseWholePesos(value);
  if (amount === null) return required ? "Requerido" : undefined;
  if (Number.isNaN(amount)) return "Un monto en pesos enteros, sin centavos (por ejemplo 15000 o 15.000)";
  return undefined;
}
