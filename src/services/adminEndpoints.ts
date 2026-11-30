import api from "./api";
import type { OrganizationLocation } from "../utils/organizationLocation";
import type { SubscriptionSummaryDto } from "./subscriptionEndpoints";

export interface OrganizationDto extends OrganizationLocation {
  id: number;
  name: string;
  type: string;
  isActive: boolean;
  coworkingPublicEnabled: boolean;
  checkinEnabled: boolean;
  timeZoneId: string;
  commissionPercent: number | null;
  createdAt: string;
  userCount: number;
  subscription: SubscriptionSummaryDto | null;
}

export interface OrganizationInput extends OrganizationLocation {
  name: string;
  type: string;
  timeZoneId: string;
  coworkingPublicEnabled: boolean;
  checkinEnabled: boolean;
  commissionPercent: number | null;
  planId?: number;
}

export interface PlatformOrganizationEarningsDto {
  organizationId: number;
  organizationName: string;
  coworkingPublicEnabled: boolean;
  commissionPercent: number | null;
  effectiveCommissionPercent: number;
  charged: number;
  refunded: number;
  commission: number;
  commissionAllTime: number;
  organizationBalance: number;
  available: number;
  hasPayoutAccount: boolean;
}

export interface PayoutDto {
  id: number;
  kind: "Monthly" | "Manual";
  periodStart: string;
  periodEnd: string;
  amount: number;
  currency: string;
  transferId: string;
  maskedAccount: string;
  institution: string;
  createdAt: string;
}

export const payOutNow = (organizationId: number) =>
  api.post<PayoutDto>(`/admin/organizations/${organizationId}/payouts`).then((r) => r.data);

export interface PlatformEarningsDto {
  from: string;
  to: string;
  defaultCommissionPercent: number;
  charged: number;
  refunded: number;
  commission: number;
  commissionAllTime: number;
  organizations: PlatformOrganizationEarningsDto[];
}

export const getPlatformEarnings = (query: { from: string; to: string }) =>
  api.get<PlatformEarningsDto>("/admin/earnings", { params: query }).then((r) => r.data);

export const getOrganizations = () =>
  api.get<OrganizationDto[]>("/admin/organizations").then((r) => r.data);

export const createOrganization = (input: OrganizationInput) =>
  api.post<OrganizationDto>("/admin/organizations", input).then((r) => r.data);

export const updateOrganization = (id: number, input: OrganizationInput) =>
  api.put<OrganizationDto>(`/admin/organizations/${id}`, input).then((r) => r.data);

export const deactivateOrganization = (id: number) =>
  api.put(`/admin/organizations/${id}/deactivate`).then((r) => r.data);

export const activateOrganization = (id: number) =>
  api.put(`/admin/organizations/${id}/activate`).then((r) => r.data);

export interface OrganizationRemovalDto {
  canDelete: boolean;
  blockers: string[];
}

export const getOrganizationRemoval = (id: number) =>
  api.get<OrganizationRemovalDto>(`/admin/organizations/${id}/removal`).then((r) => r.data);

export const removeOrganization = (id: number) =>
  api.delete(`/admin/organizations/${id}`).then((r) => r.data);

export const createOrganizationAdmin = (id: number, fullName: string, email: string) =>
  api.post(`/admin/organizations/${id}/admin`, { fullName, email }).then((r) => r.data);
