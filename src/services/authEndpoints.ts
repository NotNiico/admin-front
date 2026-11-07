import api from "./api";

export interface ActivateResponse {
  userId: number;
  fullName: string;
  email: string;
  role: string;
  token: string;
  refreshToken: string;
  mustChangePassword: boolean;
}

export const forgotPassword = (email: string) =>
  api.post<{ message: string }>("/auth/forgot-password", { email }).then((r) => r.data);

export const resetPassword = (token: string, newPassword: string) =>
  api.post<{ message: string }>("/auth/reset-password", { token, newPassword }).then((r) => r.data);

export const confirmEmail = (token: string) =>
  api.post<{ message: string; email: string }>("/auth/confirm-email", { token }).then((r) => r.data);

export interface RegisterOrganizationPayload {
  organizationName: string;
  fullName: string;
  email: string;
}

export const registerOrganization = (payload: RegisterOrganizationPayload) =>
  api.post<{ message: string }>("/auth/register/organization", payload).then((r) => r.data);

export const activateAccount =(token: string, newPassword: string) =>
  api.post<ActivateResponse>("/auth/activate", { token, newPassword }).then((r) => r.data);
