import api from "./api";
import type { PayoutAccountDto } from "./organizationEndpoints";

export type EarningsKind = "Sale" | "Refund" | "Payout";

export interface EarningsMovementDto {
  entryId: number;
  occurredAt: string;
  kind: EarningsKind;
  reservationId: number | null;
  spaceId: number | null;
  spaceName: string | null;
  startTime: string | null;
  endTime: string | null;
  customerName: string | null;
  customerEmail: string | null;
  operationId: string | null;
  payoutAccount: string | null;
  gross: number;
  commission: number;
  net: number;
}

export interface EarningsDto {
  from: string;
  to: string;
  commissionPercent: number;
  summary: { charged: number; refunded: number; commission: number; net: number };
  balance: { pending: number; available: number; total: number };
  payoutAccount: PayoutAccountDto | null;
  nextPayout: { date: string; estimatedAmount: number };
  movements: EarningsMovementDto[];
}

export interface EarningsQuery {
  from?: string;
  to?: string;
  spaceId?: number;
}

export const getMyEarnings = (query: EarningsQuery) =>
  api.get<EarningsDto>("/organizations/me/earnings", { params: query }).then((r) => r.data);

export const downloadMyEarnings = (query: EarningsQuery) =>
  api
    .get<Blob>("/organizations/me/earnings/export", { params: query, responseType: "blob" })
    .then((r) => r.data);
