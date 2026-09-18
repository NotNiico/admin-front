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
