import api from "./api";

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
  createdAt: string;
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
}

export const getSpaces = () =>
  api.get<SpaceDto[]>("/spaces").then((r) => r.data);

export const createSpace = (body: SpaceBody) =>
  api.post<SpaceDto>("/spaces", body).then((r) => r.data);

export const updateSpace = (
  id: number,
  body: SpaceBody & { isActive: boolean }
) => api.put(`/spaces/${id}`, body);

export const deleteSpace = (id: number) =>
  api.delete(`/spaces/${id}`);
