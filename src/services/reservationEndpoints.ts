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

interface PaginatedReservations {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: ReservationDto[];
}

export const getReservations = () =>
  api.get<PaginatedReservations>("/reservations").then((r) => r.data.items);

export const cancelReservation = (id: number) =>
  api.patch(`/reservations/${id}/cancel`);
