export const RESERVATION_STATUS_FILTERS: Record<string, string> = {
  Pending: "Pendiente",
  Confirmed: "Confirmado",
  Cancelled: "Cancelado",
  Rejected: "Rechazado",
  Expired: "Vencida",
};

export const RESERVATION_STATUS_LABELS: Record<string, string> = {
  ...RESERVATION_STATUS_FILTERS,
  Expired: "Terminada",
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
