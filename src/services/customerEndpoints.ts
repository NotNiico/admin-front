import api from "./api";
import type { ReservationDto } from "./reservationEndpoints";

export interface CustomerDto {
  userId: number;
  fullName: string;
  email: string;
  reservations: number;
  collected: number;
  net: number;
  lastReservationAt: string | null;
  nextReservationAt: string | null;
  customerSince: string;
}

export interface CustomerDetailDto {
  customer: CustomerDto;
  reservations: ReservationDto[];
}

export interface PaginatedCustomers {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: CustomerDto[];
}

export type CustomerSortField = "lastReservation" | "collected";

export interface CustomerQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: CustomerSortField;
  sortDir?: "asc" | "desc";
}

export const getCustomers = (params: CustomerQuery = {}) =>
  api.get<PaginatedCustomers>("/organizations/me/customers", { params }).then((r) => r.data);

export const getCustomer = (userId: number) =>
  api.get<CustomerDetailDto>(`/organizations/me/customers/${userId}`).then((r) => r.data);
