import api from "./api";

export const MAX_SPACE_IMAGES = 6;

export interface SpaceImageDto {
  id: number;
  url: string;
  thumbnailUrl: string;
  sortOrder: number;
}

export interface BusinessHoursDto {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export interface SpaceDto {
  id: number;
  name: string;
  type: string;
  capacity: number;
  description: string;
  hasProjector: boolean;
  hasSound: boolean;
  isCoworking: boolean;
  requiresApproval: boolean;
  isActive: boolean;
  minDurationMinutes: number;
  maxDurationMinutes: number;
  createdAt: string;
  images: SpaceImageDto[];
  businessHours: BusinessHoursDto[];
}

export interface SpaceBody {
  name: string;
  type: string;
  capacity: number;
  description: string;
  hasProjector: boolean;
  hasSound: boolean;
  isCoworking: boolean;
  requiresApproval: boolean;
  minDurationMinutes: number;
  maxDurationMinutes: number;
  businessHours: BusinessHoursDto[];
}

export const getSpaces = (includeInactive = false) =>
  api.get<SpaceDto[]>("/spaces", { params: includeInactive ? { includeInactive } : undefined }).then((r) => r.data);

export const createSpace = (body: SpaceBody) =>
  api.post<SpaceDto>("/spaces", body).then((r) => r.data);

export const updateSpace = (
  id: number,
  body: SpaceBody & { isActive: boolean }
) => api.put(`/spaces/${id}`, body);

export const deleteSpace = (id: number) =>
  api.delete(`/spaces/${id}`);

export const uploadSpaceImage = (spaceId: number, file: File) => {
  const form = new FormData();
  form.append("file", file);
  return api
    .post<SpaceImageDto>(`/spaces/${spaceId}/images`, form)
    .then((r) => r.data);
};

export const deleteSpaceImage = (spaceId: number, imageId: number) =>
  api.delete(`/spaces/${spaceId}/images/${imageId}`);

export interface TargetRemovalDto {
  outcome: "Blocked" | "Delete" | "Archive";
  reservations: number;
  upcoming: number;
}

export const getSpaceRemoval = (id: number) =>
  api.get<TargetRemovalDto>(`/spaces/${id}/removal`).then((r) => r.data);

export const removeSpace = (id: number) => api.delete(`/spaces/${id}/permanent`).then((r) => r.data);
