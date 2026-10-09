export const BOOKING_STATUSES = ["Pending", "Confirmed", "Cancelled"];

export const BOOKING_STATUS_FILTERS: Record<string, string> = {
  Pending: "Pendiente",
  Confirmed: "Confirmado",
  Cancelled: "Cancelado",
};

export const RESERVATION_STATUS_LABELS: Record<string, string> = {
  ...BOOKING_STATUS_FILTERS,
  Rejected: "Rechazado",
  Expired: "Vencida",
  Completed: "Terminada",
};

export function displayReservationStatus(r: { status: string; startTime: string; endTime: string }): string {
  if (r.status === "Pending" && new Date(r.startTime).getTime() <= Date.now()) return "Expired";
  if (r.status === "Confirmed" && new Date(r.endTime).getTime() < Date.now()) return "Completed";
  return r.status;
}

export function hasEnded(endTime: string): boolean {
  return new Date(endTime).getTime() <= Date.now();
}
