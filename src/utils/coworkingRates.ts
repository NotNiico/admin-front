import type { BusinessHoursDto } from "../services/spaceEndpoints";
import type { SpaceRateDto } from "../services/coworkingRatesEndpoints";
import { formatDuration, isValidRange, longestOpenWindowMinutes } from "./businessHours";

export type PublishStatus = "Publicado" | "Sin tarifa" | "Coworking deshabilitado";

export function publishStatus(s: SpaceRateDto): PublishStatus {
  if (s.hourlyPrice === null) return "Sin tarifa";
  if (!s.coworkingPublicEnabled) return "Coworking deshabilitado";
  return "Publicado";
}

export function formatPesos(amount: number): string {
  return `$${amount.toLocaleString("es-AR", { maximumFractionDigits: 0 })}`;
}

export function priceLine(s: SpaceRateDto): string | null {
  if (s.hourlyPrice === null) return null;
  const parts = [`desde ${formatPesos(s.hourlyPrice)}/hora`];
  if (s.dailyPrice !== null) parts.push(`${formatPesos(s.dailyPrice)}/día`);
  return parts.join(" · ");
}

export function maxBookableMinutes(s: SpaceRateDto): number {
  const window = longestOpenWindowMinutes(s.businessHours);
  return window > 0 ? Math.min(s.maxDurationMinutes, window) : s.maxDurationMinutes;
}

function hourlyFor(hourlyPrice: number, minutes: number): number {
  return Math.round((hourlyPrice * minutes) / 60);
}

export function rateHints(s: SpaceRateDto): string[] {
  if (s.hourlyPrice === null || s.dailyPrice === null) return [];

  const max = maxBookableMinutes(s);
  const maxHourly = hourlyFor(s.hourlyPrice, max);
  if (s.dailyPrice > maxHourly)
    return [
      `El precio por día nunca aplica: lo máximo reservable son ${formatDuration(max)}, ` +
        `que por hora cuestan ${formatPesos(maxHourly)}, menos que ${formatPesos(s.dailyPrice)}.`,
    ];

  const minHourly = hourlyFor(s.hourlyPrice, s.minDurationMinutes);
  if (s.dailyPrice <= minHourly)
    return [
      `El precio por día es menor que la reserva mínima (${formatDuration(s.minDurationMinutes)} = ` +
        `${formatPesos(minHourly)}): toda reserva va a costar ${formatPesos(s.dailyPrice)}.`,
    ];

  return [];
}

export function simulatorDurations(s: SpaceRateDto): number[] {
  const max = maxBookableMinutes(s);
  const all: number[] = [];
  for (let m = s.minDurationMinutes; m <= max; m += s.minDurationMinutes) all.push(m);
  if (all.length <= 12) return all;

  const hourly = all.filter((m) => m % 60 === 0);
  return hourly.includes(all[0]) ? hourly : [all[0], ...hourly];
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function nextOpenSlot(
  hours: BusinessHoursDto[],
  minutes: number,
): { start: Date; end: Date } | null {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 1; i <= 14; i++) {
    const day = new Date(today);
    day.setDate(today.getDate() + i);

    const h = hours.find((x) => x.dayOfWeek === day.getDay() && x.isOpen && isValidRange(x));
    if (!h) continue;
    if (toMinutes(h.closeTime) - toMinutes(h.openTime) < minutes) continue;

    const [oh, om] = h.openTime.split(":").map(Number);
    const start = new Date(day);
    start.setHours(oh, om, 0, 0);
    return { start, end: new Date(start.getTime() + minutes * 60_000) };
  }

  return null;
}
