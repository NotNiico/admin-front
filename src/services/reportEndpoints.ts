import api from "./api";

export type OccupancyUnit = "hours" | "days";
export type TrendGranularity = "day" | "week" | "month";

export interface TargetOccupancyDto {
  id: number;
  name: string;
  isActive: boolean;
  unit: OccupancyUnit;
  available: number;
  reserved: number;
  occupancy: number | null;
  reservations: number;
  noShows: number;
  cancellations: number;
}

export interface AttendanceDto {
  expected: number;
  attended: number;
  noShows: number;
  rate: number;
  lostHours: number;
}

export interface OccupancySummaryDto {
  spaceOccupancy: number | null;
  reservedHours: number;
  availableHours: number;
  totalReservations: number;
  completed: number;
  scheduled: number;
  cancelled: number;
  cancellationRate: number;
  attendance: AttendanceDto | null;
  activeUsers: number;
  usersWhoBooked: number;
}

export interface PeakHourDto {
  dayOfWeek: number;
  hour: number;
  hours: number;
}

export interface TrendBucketDto {
  start: string;
  confirmed: number;
  pending: number;
  cancelled: number;
  rejected: number;
  expired: number;
}

export interface ApprovalOutcomesDto {
  approved: number;
  rejected: number;
  expired: number;
  pending: number;
  approvalRate: number | null;
  medianResponseMinutes: number | null;
}

export interface OccupancyReportDto {
  from: string;
  to: string;
  timeZoneId: string;
  summary: OccupancySummaryDto;
  spaces: TargetOccupancyDto[];
  resources: TargetOccupancyDto[];
  peakHours: PeakHourDto[];
  trendGranularity: TrendGranularity;
  trend: TrendBucketDto[];
  approvals: ApprovalOutcomesDto;
  coworking: { hours: number; share: number; reservations: number } | null;
}

export interface ReportQuery {
  from: string;
  to: string;
}

export const getOccupancyReport = (query: ReportQuery) =>
  api.get<OccupancyReportDto>("/reports/occupancy", { params: query }).then((r) => r.data);

export const downloadOccupancyReport = (query: ReportQuery) =>
  api
    .get<Blob>("/reports/occupancy/export", { params: query, responseType: "blob" })
    .then((r) => r.data);
