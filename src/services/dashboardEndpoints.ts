import api from "./api";

export interface DashboardDto {
  today: {
    total: number;
    confirmed: number;
    pending: number;
    cancelled: number;
    rejected: number;
  };
  pendingApprovals: number;
  date: string;
}

export interface CalendarReservation {
  id: number;
  type: "Space" | "Resource";
  targetId: number;
  targetName: string;
  bookingMode: "Hourly" | "Daily" | null;
  startTime: string;
  endTime: string;
  status: "Pending" | "Confirmed";
  userFullName: string;
  quantity: number | null;
  purpose: string | null;
  approvalId: number | null;
  isCoworking: boolean;
}

export interface CalendarDto {
  timeZoneId: string;
  from: string;
  to: string;
  reservations: CalendarReservation[];
}

export const getDashboard = (date?: string) =>
  api
    .get<DashboardDto>("/dashboard", { params: date ? { date } : undefined })
    .then((r) => r.data);

export const getCalendar = (
  from: string,
  to: string,
  type?: "Space" | "Resource",
) =>
  api
    .get<CalendarDto>("/dashboard/calendar", { params: { from, to, type } })
    .then((r) => r.data);
