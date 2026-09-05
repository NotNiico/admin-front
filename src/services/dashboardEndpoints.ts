import api from "./api";

export interface DayReservation {
  id: number;
  type: string;
  targetName: string;
  startTime: string;
  endTime: string;
  status: string;
  userFullName: string;
  approvalId: number | null;
}

export interface SpaceRow {
  id: number;
  name: string;
}

export interface DashboardDto {
  today: {
    total: number;
    confirmed: number;
    pending: number;
    cancelled: number;
    rejected: number;
  };
  pendingApprovals: number;
  activeUsers: number;
  todayReservations: DayReservation[];
  spaces: SpaceRow[];
  nextReservationStart: string | null;
  previousReservationStart: string | null;
  date: string;
}

export const getDashboard = (date?: string) =>
  api
    .get<DashboardDto>("/dashboard", { params: date ? { date } : undefined })
    .then((r) => r.data);
