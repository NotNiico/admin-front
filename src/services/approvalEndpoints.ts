import api from "./api";
import type { ReservationOrigin, ReservationPaymentDto } from "./reservationEndpoints";

export interface ApprovalDto {
  id: number;
  reservationId: number;
  approverId: number | null;
  approverName: string | null;
  status: string;
  comments: string | null;
  decidedAt: string | null;
  createdAt: string;
  requesterName: string | null;
  requesterEmail: string | null;
  isCoworking: boolean;
  payment: ReservationPaymentDto | null;
  reservationType: string;
  targetName: string | null;
  startTime: string;
  endTime: string;
  quantity: number | null;
}

export interface PaginatedApprovals {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: ApprovalDto[];
}

export interface ApprovalQuery {
  page?: number;
  pageSize?: number;
  status?: string;
  search?: string;
  origin?: ReservationOrigin;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

export const getApprovals = (params: ApprovalQuery = { status: "Pending" }) =>
  api.get<PaginatedApprovals>("/approvals", { params }).then((r) => r.data);

export const getApproval = (id: number) =>
  api.get<ApprovalDto>(`/approvals/${id}`).then((r) => r.data);

export const approveApproval = (id: number, comments?: string) =>
  api.post(`/approvals/${id}/approve`, { comments });

export const rejectApproval = (id: number, comments?: string) =>
  api.post(`/approvals/${id}/reject`, { comments });
