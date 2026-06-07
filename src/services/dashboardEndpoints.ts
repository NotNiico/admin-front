import api from "./api";

export interface UpcomingReservation {
  id: number;
  type: string;
  targetName: string;
  startTime: string;
  endTime: string;
  status: string;
  userFullName: string;
}

export interface DashboardDto {
  today: {
    total: number;
    confirmed: number;
    pending: number;
    cancelled: number;
  };
  pendingApprovals: number;
  activeUsers: number;
  upcomingReservations: UpcomingReservation[];
}

export const getDashboard = () =>
  api.get<DashboardDto>("/dashboard").then((r) => r.data);
