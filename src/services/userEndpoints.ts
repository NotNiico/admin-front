import api from "./api";

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
  role: string;
  organizationId: number;
  isActive: boolean;
  createdAt: string;
}

export interface PaginatedUsers {
  items: UserDto[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const getUsers = (page = 1, pageSize = 20) =>
  api.get<PaginatedUsers>("/users", { params: { page, pageSize } }).then((r) => r.data);

export const changeUserRole = (id: number, role: 1 | 2 | 3) =>
  api.put(`/users/${id}/role`, { role });

export const deactivateUser = (id: number) =>
  api.put(`/users/${id}/deactivate`);

export const activateUser = (id: number) =>
  api.put(`/users/${id}/activate`);

export const changeMyPassword = (currentPassword: string, newPassword: string) =>
  api.put("/users/me/password", { currentPassword, newPassword });
