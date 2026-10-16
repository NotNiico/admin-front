import api from "./api";
import type { OrganizationLocation } from "../utils/organizationLocation";

export interface OrganizationDto extends OrganizationLocation {
  id: number;
  name: string;
  type: string;
  isActive: boolean;
  coworkingPublicEnabled: boolean;
  checkinEnabled: boolean;
  timeZoneId: string;
  createdAt: string;
  userCount: number;
}

export interface OrganizationInput extends OrganizationLocation {
  name: string;
  type: string;
  timeZoneId: string;
  coworkingPublicEnabled: boolean;
  checkinEnabled: boolean;
}

export const getOrganizations = () =>
  api.get<OrganizationDto[]>("/admin/organizations").then((r) => r.data);

export const createOrganization = (input: OrganizationInput) =>
  api.post<OrganizationDto>("/admin/organizations", input).then((r) => r.data);

export const updateOrganization = (id: number, input: OrganizationInput) =>
  api.put<OrganizationDto>(`/admin/organizations/${id}`, input).then((r) => r.data);

export const deactivateOrganization = (id: number) =>
  api.put(`/admin/organizations/${id}/deactivate`).then((r) => r.data);

export const createOrganizationAdmin = (id: number, fullName: string, email: string) =>
  api.post(`/admin/organizations/${id}/admin`, { fullName, email }).then((r) => r.data);
