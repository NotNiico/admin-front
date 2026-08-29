import api from "./api";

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
}

export const getApprovals = (params: ApprovalQuery = { status: "Pending" }) =>
  api.get<PaginatedApprovals>("/approvals", { params }).then((r) => r.data);

export const approveApproval = (id: number) =>
  api.post(`/approvals/${id}/approve`, {});

export const rejectApproval = (id: number) =>
  api.post(`/approvals/${id}/reject`, {});
