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

export function displayReservationStatus(r: { status: string; endTime: string }): string {
  if (r.status === "Expired") return "Completed";

  const active = r.status === "Confirmed" || r.status === "Pending";
  return active && new Date(r.endTime).getTime() < Date.now() ? "Completed" : r.status;
}

export function hasEnded(endTime: string): boolean {
  return new Date(endTime).getTime() <= Date.now();
}
