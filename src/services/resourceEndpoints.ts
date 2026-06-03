import api from "./api";

export interface ResourceDto {
  id: number;
  name: string;
  category: string;
  description: string;
  quantity: number;
  requiresApproval: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface ResourceBody {
  name: string;
  category: string;
  description: string;
  quantity: number;
  requiresApproval: boolean;
}

export const getResources = () =>
  api.get<ResourceDto[]>("/resources").then((r) => r.data);

export const createResource = (body: ResourceBody) =>
  api.post<ResourceDto>("/resources", body).then((r) => r.data);

export const updateResource = (
  id: number,
  body: ResourceBody & { isActive: boolean }
) => api.put(`/resources/${id}`, body);

export const deleteResource = (id: number) =>
  api.delete(`/resources/${id}`);
