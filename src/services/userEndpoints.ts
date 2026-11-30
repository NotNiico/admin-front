import api from "./api";

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
  role: string;
  organizationId: number | null;
  isActive: boolean;
  mustChangePassword: boolean;
  invitationPending: boolean;
  createdAt: string;
}

export interface PaginatedUsers {
  items: UserDto[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  role?: string;
  status?: string;
}

export const getUsers = (params: UserQuery = {}) =>
  api.get<PaginatedUsers>("/users", { params }).then((r) => r.data);

export const changeUserRole = (id: number, role: 1 | 2 | 3) =>
  api.put(`/users/${id}/role`, { role });

export const deactivateUser = (id: number) =>
  api.put(`/users/${id}/deactivate`);

export const activateUser = (id: number) => api.put(`/users/${id}/activate`);

export const changeMyPassword = (
  currentPassword: string,
  newPassword: string,
) =>
  api
    .put<{
      token: string;
      refreshToken: string;
    }>("/users/me/password", { currentPassword, newPassword })
    .then((r) => r.data);

export const inviteUser = (fullName: string, email: string, role: 2 | 3) =>
  api.post("/users/invite", { fullName, email, role }).then((r) => r.data);

export const resendInvite = (id: number) =>
  api.post(`/users/${id}/resend-invite`).then((r) => r.data);

export const updateMyProfile = (fullName: string, email: string, currentPassword?: string) =>
  api
    .put<{ message: string; pendingEmail: string | null }>("/users/me", { fullName, email, currentPassword })
    .then((r) => r.data);

export const cancelMyEmailChange = () => api.delete("/users/me/pending-email");
