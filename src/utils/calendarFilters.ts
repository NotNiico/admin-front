import type { CalendarReservation } from "../services/dashboardEndpoints";
import type { CalendarStatusFilter } from "./calendar";
import { matchesSearch } from "./textMatching";

export interface CalendarFilters {
  search: string;
  status: CalendarStatusFilter;
  target: string;
}

export const targetFilterKey = (type: string, id: number) => `${type}:${id}`;

export const activeFilterCount = ({ status, target }: CalendarFilters) =>
  (status !== "todas" ? 1 : 0) + (target !== "" ? 1 : 0);

export const isFiltering = (filters: CalendarFilters) =>
  filters.search.trim() !== "" || activeFilterCount(filters) > 0;

export function applyCalendarFilters(reservations: CalendarReservation[], filters: CalendarFilters) {
  return reservations.filter(
    (r) =>
      matchesSearch(filters.search, r.userFullName, r.targetName) &&
      (filters.status === "todas" || (filters.status === "pendientes") === (r.status === "Pending")) &&
      (filters.target === "" || targetFilterKey(r.type, r.targetId) === filters.target),
  );
}
