import api from "./api";

export interface ReservationDto {
  id: number;
  type: string;
  itemName: string;
  userName: string;
  startTime: string;
  endTime: string;
  status: string;
  createdAt: string;
}

export const getReservations = () =>
  api.get<ReservationDto[]>("/reservations").then((r) => r.data);

export const cancelReservation = (id: number) =>
  api.patch(`/reservations/${id}/cancel`);
