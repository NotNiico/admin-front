import api from "./api";

export interface OrganizationDto {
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

export const getOrganizations = () =>
  api.get<OrganizationDto[]>("/admin/organizations").then((r) => r.data);

export const createOrganization = (name: string, type: string, timeZoneId: string) =>
  api
    .post<OrganizationDto>("/admin/organizations", { name, type, timeZoneId })
    .then((r) => r.data);

export const updateOrganization = (
  id: number,
  name: string,
  type: string,
  coworkingPublicEnabled: boolean,
  checkinEnabled: boolean,
  timeZoneId: string
) =>
  api
    .put(`/admin/organizations/${id}`, {
      name,
      type,
      coworkingPublicEnabled,
      checkinEnabled,
      timeZoneId,
    })
    .then((r) => r.data);

export const deactivateOrganization = (id: number) =>
  api.put(`/admin/organizations/${id}/deactivate`).then((r) => r.data);

export const createOrganizationAdmin = (id: number, fullName: string, email: string) =>
  api.post(`/admin/organizations/${id}/admin`, { fullName, email }).then((r) => r.data);
