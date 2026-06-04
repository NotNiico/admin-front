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
}

interface PaginatedApprovals {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: ApprovalDto[];
}

export const getApprovals = () =>
  api
    .get<PaginatedApprovals>("/approvals", { params: { status: "Pending" } })
    .then((r) => r.data.items);

export const approveApproval = (id: number) =>
  api.post(`/approvals/${id}/approve`, {});

export const rejectApproval = (id: number) =>
  api.post(`/approvals/${id}/reject`, {});
