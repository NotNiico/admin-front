import api from "./api";

export interface ReservationDto {
  id: number;
  userId: number;
  userFullName: string;
  type: string;
  targetId: number;
  targetName: string;
  quantity: number | null;
  startTime: string;
  endTime: string;
  purpose: string;
  status: string;
  createdAt: string;
}

export interface PaginatedReservations {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: ReservationDto[];
}

export interface ReservationQuery {
  page?: number;
  pageSize?: number;
  status?: string;
  type?: string;
  search?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

export const getReservations = (params: ReservationQuery = {}) =>
  api.get<PaginatedReservations>("/reservations", { params }).then((r) => r.data);

export const cancelReservation = (id: number) =>
  api.delete(`/reservations/${id}`);
