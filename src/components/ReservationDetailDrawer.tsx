import { Button } from "@mui/material";
import dayjs from "dayjs";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { ReservationPaymentDto } from "../services/reservationEndpoints";
import { clockIn } from "../utils/calendar";
import { isAllDay } from "../utils/calendarLayout";
import { customerRows, paymentRows } from "../utils/reservationPayment";
import { RESERVATION_STATUS_LABELS, displayReservationStatus, hasEnded } from "../utils/reservationStatus";
import DetailDrawer, { type DetailRow, type DetailSection } from "./DetailDrawer";

export interface ReservationDetail {
  id: number;
  type: string;
  targetName: string;
  bookingMode?: "Hourly" | "Daily" | null;
  startTime: string;
  endTime: string;
  status: string;
  userFullName: string;
  userEmail?: string | null;
  quantity: number | null;
  purpose: string | null;
  approvalId?: number | null;
  isCoworking?: boolean;
  payment?: ReservationPaymentDto | null;
  hasCheckin?: boolean;
  checkedInAt?: string | null;
}

interface ReservationDetailDrawerProps {
  reservation: ReservationDetail | null;
  timeZone: string;
  onClose: () => void;
  onDecide?: (approvalId: number, user: string, request: string) => void;
  actions?: ReactNode;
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

function typeLabel(reservation: ReservationDetail): string {
  if (reservation.type === "Space") return reservation.isCoworking ? "Espacio · coworking" : "Espacio";
  return isAllDay(reservation) ? "Recurso · préstamo por días" : "Recurso";
}

function requestSummary(reservation: ReservationDetail, timeZone: string): string {
  const { startTime, endTime, targetName } = reservation;
  if (isAllDay(reservation))
    return `${moment(startTime, timeZone).toLowerCase()} a ${moment(endTime, timeZone).toLowerCase()} el recurso "${targetName}"`;
  return `${clockIn(startTime, timeZone)} a ${clockIn(endTime, timeZone)} del ${longDate(startTime, timeZone).toLowerCase()} en "${targetName}"`;
}

function attendanceLabel(reservation: ReservationDetail, timeZone: string): string {
  if (reservation.checkedInAt) return `Confirmada a las ${clockIn(reservation.checkedInAt, timeZone)}`;
  return hasEnded(reservation.endTime) ? "Sin confirmar" : "Todavía no confirmada";
}

function reservationRows(reservation: ReservationDetail, timeZone: string): DetailRow[] {
  const rows: DetailRow[] = [];
  if (!reservation.payment) rows.push({ label: "Persona", value: reservation.userFullName });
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
  if (reservation.hasCheckin && reservation.status === "Confirmed")
    rows.push({ label: "Asistencia", value: attendanceLabel(reservation, timeZone) });
  return rows;
}

function reservationSections(reservation: ReservationDetail, timeZone: string): DetailSection[] {
  const sections: DetailSection[] = [{ title: "Reserva", rows: reservationRows(reservation, timeZone) }];
  if (reservation.payment) {
    sections.push({ title: "Cliente", rows: customerRows(reservation.userFullName, reservation.userEmail ?? null) });
    sections.push({ title: "Pago", rows: paymentRows(reservation.payment, timeZone) });
  }
  return sections;
}

export default function ReservationDetailDrawer({
  reservation,
  timeZone,
  onClose,
  onDecide,
  actions,
}: ReservationDetailDrawerProps) {
  const navigate = useNavigate();
  const pending = reservation?.status === "Pending";

  const coworkingAction =
    reservation?.isCoworking && reservation.payment === undefined ? (
      <Button
        variant="outlined"
        onClick={() =>
          navigate(`/reservas?origin=coworking&search=${encodeURIComponent(reservation.userFullName)}`)
        }
      >
        Ver en Reservas
      </Button>
    ) : null;

  const decideAction =
    reservation && pending && onDecide ? (
      reservation.approvalId != null ? (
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
    ) : null;

  return (
    <DetailDrawer
      open={reservation !== null}
      onClose={onClose}
      title={reservation?.targetName ?? ""}
      subtitle={reservation ? typeLabel(reservation) : undefined}
      statusLabel={
        reservation ? RESERVATION_STATUS_LABELS[displayReservationStatus(reservation)] ?? reservation.status : undefined
      }
      sections={reservation ? reservationSections(reservation, timeZone) : []}
      actions={
        actions || coworkingAction || decideAction ? (
          <>
            {actions}
            {coworkingAction}
            {decideAction}
          </>
        ) : undefined
      }
    />
  );
}
