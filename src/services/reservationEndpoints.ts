import api from "./api";

export type PaymentStatus = "Pending" | "Approved" | "Rejected" | "Refunded";

export interface ReservationPaymentDto {
  amount: number;
  currency: string;
  status: PaymentStatus;
  cardBrand: string | null;
  cardLast4: string | null;
  providerPaymentId: string | null;
  statusDetail: string | null;
  paidAt: string | null;
  refundedAt: string | null;
  commissionPercent: number | null;
  commission: number | null;
  net: number | null;
}

export interface ReservationDto {
  id: number;
  userId: number;
  userFullName: string;
  userEmail: string | null;
  isCoworking: boolean;
  payment: ReservationPaymentDto | null;
  type: string;
  targetId: number;
  targetName: string;
  bookingMode?: "Hourly" | "Daily" | null;
  quantity: number | null;
  startTime: string;
  endTime: string;
  purpose: string;
  status: string;
  createdAt: string;
  hasCheckin?: boolean;
  checkedInAt?: string | null;
}

export interface PaginatedReservations {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: ReservationDto[];
}

export type ReservationOrigin = "internal" | "coworking";

export interface ReservationQuery {
  page?: number;
  pageSize?: number;
  status?: string;
  type?: string;
  search?: string;
  origin?: ReservationOrigin;
  from?: string;
  to?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

export const ORIGIN_OPTIONS: { value: ReservationOrigin; label: string }[] = [
  { value: "internal", label: "Empleados" },
  { value: "coworking", label: "Clientes coworking" },
];

export const getReservations = (params: ReservationQuery = {}) =>
  api.get<PaginatedReservations>("/reservations", { params }).then((r) => r.data);

export const cancelReservation = (id: number) =>
  api.delete(`/reservations/${id}`);
