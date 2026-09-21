import type { BusinessHoursDto } from "../services/spaceEndpoints";

export const DAY_NAMES: Record<number, string> = {
  0: "Domingo",
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};

const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export const DEFAULT_OPEN = "08:00";
export const DEFAULT_CLOSE = "19:00";

export const DEFAULT_MIN_DURATION = 60;
export const DEFAULT_MAX_DURATION = 720;

export const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120, 180, 240, 360, 480, 720].map(
  (minutes) => ({ value: minutes, label: formatDuration(minutes) }),
);

export function formatDuration(minutes: number): string {
  if (minutes % 60 === 0) return minutes === 60 ? "1 hora" : `${minutes / 60} horas`;
  if (minutes > 60) return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
  return `${minutes} minutos`;
}

export function validateDurationLimits(min: number, max: number): string | undefined {
  if (max < min) return "La duración máxima tiene que ser mayor o igual a la mínima.";
  return undefined;
}

export const DEFAULT_MIN_DAYS = 1;
export const DEFAULT_MAX_DAYS = 30;

export const DAY_OPTIONS = [1, 2, 3, 5, 7, 14, 30, 60, 90, 180, 365].map((days) => ({
  value: days,
  label: formatDays(days),
}));

export function formatDays(days: number): string {
  return days === 1 ? "1 día" : `${days} días`;
}

export function validateDayLimits(min: number, max: number): string | undefined {
  if (max < min) return "El préstamo máximo tiene que ser mayor o igual al mínimo.";
  return undefined;
}

export function longestOpenWindowMinutes(hours: BusinessHoursDto[]): number {
  return Math.max(
    0,
    ...hours
      .filter((h) => h.isOpen && isValidRange(h))
      .map((h) => toMinutes(h.closeTime) - toMinutes(h.openTime)),
  );
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function sortByWeekOrder(hours: BusinessHoursDto[]): BusinessHoursDto[] {
  return [...hours].sort(
    (a, b) => WEEK_ORDER.indexOf(a.dayOfWeek) - WEEK_ORDER.indexOf(b.dayOfWeek),
  );
}

export function defaultBusinessHours(): BusinessHoursDto[] {
  return WEEK_ORDER.map((dayOfWeek) => ({
    dayOfWeek,
    isOpen: dayOfWeek !== 0 && dayOfWeek !== 6,
    openTime: DEFAULT_OPEN,
    closeTime: DEFAULT_CLOSE,
  }));
}

export function isValidRange(h: BusinessHoursDto): boolean {
  return Boolean(h.openTime) && Boolean(h.closeTime) && h.openTime < h.closeTime;
}

export function validateBusinessHours(hours: BusinessHoursDto[]): string | undefined {
  const open = hours.filter((h) => h.isOpen);

  if (open.length === 0)
    return "Habilitá al menos un día. Si no querés que se pueda reservar, desactivá el espacio.";

  if (open.some((h) => !h.openTime || !h.closeTime))
    return "Completá los horarios de los días habilitados.";

  const broken = open.find((h) => !isValidRange(h));
  if (broken)
    return `El ${DAY_NAMES[broken.dayOfWeek].toLowerCase()} cierra antes de abrir.`;

  return undefined;
}

export function summarize(hours: BusinessHoursDto[]): string {
  const open = sortByWeekOrder(hours).filter((h) => h.isOpen && isValidRange(h));
  if (open.length === 0) return "Sin días habilitados";

  const sameRange = open.every(
    (h) => h.openTime === open[0].openTime && h.closeTime === open[0].closeTime,
  );
  if (!sameRange) return `${open.length} días con horarios distintos`;

  const days = open.map((h) => DAY_NAMES[h.dayOfWeek].slice(0, 3)).join(", ");
  return `${days} · ${open[0].openTime} a ${open[0].closeTime}`;
}
