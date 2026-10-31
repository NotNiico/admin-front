import { alpha } from "@mui/material";
import type { Theme } from "@mui/material/styles";
import type { CalendarReservation } from "../services/dashboardEndpoints";

export type EventLook = Pick<CalendarReservation, "status" | "isCoworking">;

export const isPending = (reservation: EventLook) => reservation.status === "Pending";

export const eventTint = (theme: Theme, reservation: EventLook) =>
  reservation.isCoworking
    ? theme.palette.coworking.main
    : theme.palette[isPending(reservation) ? "warning" : "success"].main;

export const eventSkin = (theme: Theme, reservation: EventLook) => {
  const tint = eventTint(theme, reservation);
  return {
    backgroundColor: alpha(tint, 0.14),
    border: `1px ${isPending(reservation) ? "dashed" : "solid"} ${alpha(tint, 0.5)}`,
    borderLeft: `3px solid ${tint}`,
    color: tint,
  };
};
