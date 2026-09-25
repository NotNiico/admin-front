import api from "./api";
import type { BusinessHoursDto } from "./spaceEndpoints";

export interface SpaceRateDto {
  spaceId: number;
  spaceName: string;
  minDurationMinutes: number;
  maxDurationMinutes: number;
  coworkingPublicEnabled: boolean;
  hourlyPrice: number | null;
  dailyPrice: number | null;
  currency: string;
  updatedAt: string | null;
  businessHours: BusinessHoursDto[];
}

export interface UpsertSpaceRateBody {
  hourlyPrice: number;
  dailyPrice: number | null;
}

export interface QuoteDto {
  spaceId: number;
  startTime: string;
  endTime: string;
  minutes: number;
  hourlyPrice: number;
  dailyPrice: number | null;
  hourlySubtotal: number;
  total: number;
  currency: string;
  dailyCapApplied: boolean;
  fullDayMinutes: number | null;
}

export const getSpaceRates = () =>
  api.get<SpaceRateDto[]>("/coworkingrates").then((r) => r.data);

export const upsertSpaceRate = (spaceId: number, body: UpsertSpaceRateBody) =>
  api.put(`/coworkingrates/space/${spaceId}`, body);

export const deleteSpaceRate = (spaceId: number) =>
  api.delete(`/coworkingrates/space/${spaceId}`);

export const quoteSpaceRate = (spaceId: number, start: string, end: string) =>
  api
    .get<QuoteDto>(`/coworkingrates/space/${spaceId}/quote`, { params: { start, end } })
    .then((r) => r.data);
