import api from "./api";

export type SubscriptionStatus = "Trial" | "Active" | "PastDue" | "Suspended" | "Cancelled";

export type SubscriptionEventKind =
  | "Created"
  | "PlanChanged"
  | "PlanScheduled"
  | "TrialExtended"
  | "TrialEndingNotified"
  | "Renewed"
  | "PaymentFailed"
  | "Suspended"
  | "Reactivated"
  | "Cancelled";

export interface PlanDto {
  id: number;
  code: string;
  name: string;
  monthlyPrice: number;
  currency: string;
  maxSpaces: number | null;
  maxResources: number | null;
  maxUsers: number | null;
  coworkingEnabled: boolean;
  checkinEnabled: boolean;
  reportsEnabled: boolean;
  trialDays: number | null;
  sortOrder: number;
  isActive: boolean;
}

export type PlanInput = Omit<PlanDto, "id" | "code" | "currency">;

export interface SubscriptionSummaryDto {
  planId: number;
  planCode: string;
  planName: string;
  status: SubscriptionStatus;
  currentPeriodEnd: string;
  trialEndsAt: string | null;
  isComplimentary: boolean;
  customMonthlyPrice: number | null;
  monthlyPrice: number;
}

export interface PlanUsageItemDto {
  used: number;
  max: number | null;
  atLimit: boolean;
}

export interface SubscriptionEventDto {
  kind: SubscriptionEventKind;
  fromPlanName: string | null;
  toPlanName: string | null;
  note: string | null;
  createdAt: string;
}

export type CardBrand = "Visa" | "Mastercard" | "Amex";

export interface CardPayload {
  cardBrand: CardBrand;
  cardLast4: string;
}

export type InvoiceKind = "Activation" | "Renewal" | "Upgrade";
export type InvoiceStatus = "Pending" | "Paid" | "Void";

export interface InvoiceDto {
  id: number;
  number: string;
  kind: InvoiceKind;
  status: InvoiceStatus;
  planName: string | null;
  organizationName: string | null;
  organizationId: number;
  periodStart: string;
  periodEnd: string;
  amount: number;
  cardBrand: string | null;
  cardLast4: string | null;
  attemptCount: number;
  failureMessage: string | null;
  dueAt: string;
  suspendsAt: string;
  paidAt: string | null;
  paidOutOfBand: boolean;
  createdAt: string;
}

export interface SubscriptionStatusDto {
  status: SubscriptionStatus;
  planName: string;
  trialEndsAt: string | null;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  suspendsAt: string | null;
}

export interface SubscriptionDto extends SubscriptionSummaryDto {
  plan: PlanDto;
  currentPeriodStart: string;
  nextPlanName: string | null;
  pendingPlanName: string | null;
  cancelAtPeriodEnd: boolean;
  card: { brand: string; last4: string } | null;
  pendingInvoice: InvoiceDto | null;
  usage: {
    spaces: PlanUsageItemDto;
    resources: PlanUsageItemDto;
    users: PlanUsageItemDto;
    activeUsers: number;
    invitedUsers: number;
  };
  events: SubscriptionEventDto[];
}

export interface AssignPlanInput {
  planId: number;
  isComplimentary: boolean;
  customMonthlyPrice: number | null;
}

export const getMySubscription = () =>
  api.get<SubscriptionDto>("/organizations/me/subscription").then((r) => r.data);

export const getMyPlans = () => api.get<PlanDto[]>("/organizations/me/plans").then((r) => r.data);

export const getAllPlans = () => api.get<PlanDto[]>("/admin/plans").then((r) => r.data);

export const updatePlan = (id: number, input: PlanInput) =>
  api.put<PlanDto>(`/admin/plans/${id}`, input).then((r) => r.data);

export const assignPlan = (organizationId: number, input: AssignPlanInput) =>
  api.put<SubscriptionDto>(`/admin/organizations/${organizationId}/subscription`, input).then((r) => r.data);

export const paySubscription = (planId: number | null, card: CardPayload | null) =>
  api.post<SubscriptionDto>("/organizations/me/subscription/pay", { planId, card }).then((r) => r.data);

export const changePlan = (planId: number, card: CardPayload | null) =>
  api.put<SubscriptionDto>("/organizations/me/subscription/plan", { planId, card }).then((r) => r.data);

export const updateCard = (card: CardPayload) =>
  api.put<SubscriptionDto>("/organizations/me/subscription/card", { card }).then((r) => r.data);

export const setCancellation = (cancel: boolean) =>
  api.put<SubscriptionDto>("/organizations/me/subscription/cancellation", { cancel }).then((r) => r.data);

export const getMyInvoices = () =>
  api.get<InvoiceDto[]>("/organizations/me/subscription/invoices").then((r) => r.data);

export interface SubscriptionsOverviewDto {
  from: string;
  to: string;
  monthlyRecurringRevenue: number;
  collectedInPeriod: number;
  outstanding: number;
  byStatus: Record<SubscriptionStatus, number>;
  complimentary: number;
  invoices: InvoiceDto[];
}

export const getSubscriptionsOverview = (query: { from: string; to: string }) =>
  api.get<SubscriptionsOverviewDto>("/admin/subscriptions", { params: query }).then((r) => r.data);

export const markInvoicePaid = (invoiceId: number) =>
  api.post(`/admin/subscriptions/invoices/${invoiceId}/mark-paid`).then((r) => r.data);
