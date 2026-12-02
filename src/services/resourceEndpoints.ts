import api from "./api";
import type { BusinessHoursDto, TargetRemovalDto } from "./spaceEndpoints";

export type BookingMode = "Hourly" | "Daily";

export interface ResourceDto {
  id: number;
  name: string;
  category: string;
  description: string;
  quantity: number;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  requiresApproval: boolean;
  isActive: boolean;
  bookingMode: BookingMode;
  minDurationMinutes: number;
  maxDurationMinutes: number;
  minDurationDays: number;
  maxDurationDays: number;
  createdAt: string;
  businessHours: BusinessHoursDto[];
}

export interface ResourceBody {
  name: string;
  category: string;
  description: string;
  quantity: number;
  requiresApproval: boolean;
  bookingMode: BookingMode;
  minDurationMinutes: number;
  maxDurationMinutes: number;
  minDurationDays: number;
  maxDurationDays: number;
  businessHours: BusinessHoursDto[];
}

export const getResources = (includeInactive = false) =>
  api.get<ResourceDto[]>("/resources", { params: includeInactive ? { includeInactive } : undefined }).then((r) => r.data);

export const createResource = (body: ResourceBody) =>
  api.post<ResourceDto>("/resources", body).then((r) => r.data);

export const updateResource = (
  id: number,
  body: ResourceBody & { isActive: boolean }
) => api.put(`/resources/${id}`, body);

export const deleteResource = (id: number) =>
  api.delete(`/resources/${id}`);

export const uploadResourceImage = (resourceId: number, file: File) => {
  const form = new FormData();
  form.append("file", file);
  return api
    .post<{ imageUrl: string; thumbnailUrl: string }>(
      `/resources/${resourceId}/image`,
      form
    )
    .then((r) => r.data.imageUrl);
};

export const deleteResourceImage = (resourceId: number) =>
  api.delete(`/resources/${resourceId}/image`);

export const getResourceRemoval = (id: number) =>
  api.get<TargetRemovalDto>(`/resources/${id}/removal`).then((r) => r.data);

export const removeResource = (id: number) => api.delete(`/resources/${id}/permanent`).then((r) => r.data);
