import api from "./api";

export interface CoworkingRateDto {
  id: number;
  spaceId: number;
  spaceName: string;
  period: string;
  price: number;
  currency: string;
  isActive: boolean;
}

export interface CoworkingRateBody {
  spaceId: number;
  period: string;
  price: number;
  currency: string;
}

export interface UpdateCoworkingRateBody {
  period: string;
  price: number;
  currency: string;
  isActive: boolean;
}

// endpoint para obtener las tarifas de coworking
export const getCoworkingRates = () =>
  api.get<CoworkingRateDto[]>("/coworkingrates").then((r) => r.data);

// endpoint para crear una nueva tarifa de coworking
export const createCoworkingRate = (body: CoworkingRateBody) =>
  api.post<CoworkingRateDto>("/coworkingrates", body).then((r) => r.data);

// endpoint para actualizar una tarifa de coworking existente
export const updateCoworkingRate = (id: number, body: UpdateCoworkingRateBody) =>
  api.put(`/coworkingrates/${id}`, body);

// endpoint para eliminar una tarifa de coworking
export const deleteCoworkingRate = (id: number) =>
  api.delete(`/coworkingrates/${id}`);
