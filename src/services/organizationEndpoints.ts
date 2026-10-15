import api from "./api";
import type { OrganizationDto } from "./adminEndpoints";
import type { OrganizationLocation } from "../utils/organizationLocation";

export const getMyOrganization = () =>
  api.get<OrganizationDto>("/organizations/me").then((r) => r.data);

export const updateMyLocation = (location: OrganizationLocation) =>
  api.put<{ message: string }>("/organizations/me/location", location).then((r) => r.data);
