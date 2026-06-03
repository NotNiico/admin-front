import api from "./api";

export interface ApprovalDto {
  id: number;
  requestCode: string;
  requesterName: string;
  itemName: string;
  startTime: string;
  endTime: string;
  status: string;
  createdAt: string;
}

export const getApprovals = () =>
  api.get<ApprovalDto[]>("/approvals").then((r) => r.data);

export const approveApproval = (id: number) =>
  api.patch(`/approvals/${id}/approve`);

export const rejectApproval = (id: number) =>
  api.patch(`/approvals/${id}/reject`);
