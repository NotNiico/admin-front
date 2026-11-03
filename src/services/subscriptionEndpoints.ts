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

export interface SubscriptionDto extends SubscriptionSummaryDto {
  plan: PlanDto;
  currentPeriodStart: string;
  nextPlanName: string | null;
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
