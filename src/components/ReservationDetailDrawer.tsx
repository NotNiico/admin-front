import { Button } from "@mui/material";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import type { CalendarReservation } from "../services/dashboardEndpoints";
import { clockIn } from "../utils/calendar";
import { isAllDay } from "../utils/calendarLayout";
import DetailDrawer, { type DetailRow } from "./DetailDrawer";

interface ReservationDetailDrawerProps {
  reservation: CalendarReservation | null;
  timeZone: string;
  onClose: () => void;
  onDecide: (approvalId: number, user: string, request: string) => void;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const longDate = (iso: string, timeZone: string) =>
  capitalize(dayjs(iso).tz(timeZone).locale("es").format("dddd D [de] MMMM"));

const moment = (iso: string, timeZone: string) =>
  `${longDate(iso, timeZone)}, ${clockIn(iso, timeZone)}`;

function duration(startIso: string, endIso: string): string {
  const minutes = dayjs(endIso).diff(dayjs(startIso), "minute");
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

function typeLabel(reservation: CalendarReservation): string {
  if (reservation.type === "Space") return "Espacio";
  return isAllDay(reservation) ? "Recurso · préstamo por días" : "Recurso";
}

function requestSummary(reservation: CalendarReservation, timeZone: string): string {
  const { startTime, endTime, targetName } = reservation;
  if (isAllDay(reservation))
    return `${moment(startTime, timeZone).toLowerCase()} a ${moment(endTime, timeZone).toLowerCase()} el recurso "${targetName}"`;
  return `${clockIn(startTime, timeZone)} a ${clockIn(endTime, timeZone)} del ${longDate(startTime, timeZone).toLowerCase()} en "${targetName}"`;
}

export default function ReservationDetailDrawer({
  reservation,
  timeZone,
  onClose,
  onDecide,
}: ReservationDetailDrawerProps) {
  const navigate = useNavigate();
  const pending = reservation?.status === "Pending";

  const rows: DetailRow[] = [];
  if (reservation) {
    rows.push({ label: "Persona", value: reservation.userFullName });
    if (isAllDay(reservation)) {
      rows.push({ label: "Retiro", value: moment(reservation.startTime, timeZone) });
      rows.push({ label: "Devolución", value: moment(reservation.endTime, timeZone) });
    } else {
      rows.push({ label: "Fecha", value: longDate(reservation.startTime, timeZone) });
      rows.push({
        label: "Horario",
        value: `${clockIn(reservation.startTime, timeZone)} – ${clockIn(reservation.endTime, timeZone)}`,
      });
      rows.push({ label: "Duración", value: duration(reservation.startTime, reservation.endTime) });
    }
    if (reservation.type === "Resource") rows.push({ label: "Cantidad", value: reservation.quantity });
    rows.push({ label: "Motivo", value: reservation.purpose });
  }

  return (
    <DetailDrawer
      open={reservation !== null}
      onClose={onClose}
      title={reservation?.targetName ?? ""}
      subtitle={reservation ? typeLabel(reservation) : undefined}
      statusLabel={reservation ? (pending ? "Pendiente" : "Confirmado") : undefined}
      sections={reservation ? [{ title: "Reserva", rows }] : []}
      actions={
        reservation && pending ? (
          reservation.approvalId !== null ? (
            <Button
              variant="contained"
              onClick={() =>
                onDecide(reservation.approvalId!, reservation.userFullName, requestSummary(reservation, timeZone))
              }
            >
              Aprobar o rechazar
            </Button>
          ) : (
            <Button variant="contained" onClick={() => navigate("/solicitudes")}>
              Ver en Solicitudes
            </Button>
          )
        ) : undefined
      }
    />
  );
}
