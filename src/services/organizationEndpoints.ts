import api from "./api";
import type { OrganizationDto } from "./adminEndpoints";
import type { OrganizationLocation } from "../utils/organizationLocation";

export const getMyOrganization = () =>
  api.get<OrganizationDto>("/organizations/me").then((r) => r.data);

export const updateMyLocation = (location: OrganizationLocation) =>
  api.put<OrganizationDto>("/organizations/me/location", location).then((r) => r.data);

export const updateMyServices = (coworkingPublicEnabled: boolean, checkinEnabled: boolean) =>
  api
    .put<OrganizationDto>("/organizations/me/services", { coworkingPublicEnabled, checkinEnabled })
    .then((r) => r.data);

export interface PayoutAccountDto {
  maskedNumber: string;
  isVirtualWallet: boolean;
  institution: string;
  alias: string | null;
  holderName: string;
  holderTaxId: string;
  updatedAt: string;
  updatedByName: string | null;
}

export interface PayoutAccountInput {
  accountNumber: string;
  alias: string | null;
  holderName: string;
  holderTaxId: string;
  currentPassword: string;
}

export const getMyPayoutAccount = () =>
  api
    .get<{ account: PayoutAccountDto | null }>("/organizations/me/payout-account")
    .then((r) => r.data.account);

export const updateMyPayoutAccount = (input: PayoutAccountInput) =>
  api
    .put<{ account: PayoutAccountDto }>("/organizations/me/payout-account", input)
    .then((r) => r.data.account);
