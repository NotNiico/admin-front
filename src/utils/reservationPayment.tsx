import { Link } from "@mui/material";
import StatusBadge from "../components/Badge";
import type { DetailRow } from "../components/DetailSections";
import type { ReservationPaymentDto } from "../services/reservationEndpoints";
import { formatPesos } from "./coworkingRates";
import { formatDateTime, formatPercent } from "./earnings";

export const PAYMENT_STATUS_LABEL: Record<string, string> = {
  Pending: "Pendiente",
  Approved: "Pagado",
  Rejected: "Rechazado",
  Refunded: "Reembolsado",
};

const CARD_BRAND_LABEL: Record<string, string> = {
  Visa: "Visa",
  Mastercard: "Mastercard",
  Amex: "American Express",
};

export const cardLabel = (p: ReservationPaymentDto) =>
  p.cardBrand && p.cardLast4
    ? `${CARD_BRAND_LABEL[p.cardBrand] ?? p.cardBrand} terminada en ${p.cardLast4}`
    : null;

export const commissionLabel = (p: ReservationPaymentDto) =>
  p.commission === null || p.commissionPercent === null
    ? null
    : `${formatPesos(p.commission)} (${formatPercent(p.commissionPercent)})`;

export const approvedPayment = (p: ReservationPaymentDto | null | undefined) =>
  p?.status === "Approved" ? p : null;

export const refundNotice = (p: ReservationPaymentDto) =>
  `Se le devuelven ${formatPesos(p.amount)} al cliente y le avisamos por email.`;

export const approvalIncomeNotice = (p: ReservationPaymentDto) =>
  p.net === null || p.commissionPercent === null
    ? `Vas a recibir ${formatPesos(p.amount)}.`
    : `Vas a recibir ${formatPesos(p.net)} (el ${formatPercent(100 - p.commissionPercent)} después de la comisión de Optimeet).`;

export function customerRows(name: string, email: string | null): DetailRow[] {
  return [
    { label: "Nombre", value: name },
    { label: "Email", value: email ? <Link href={`mailto:${email}`}>{email}</Link> : null },
  ];
}

export function paymentRows(p: ReservationPaymentDto, timeZone: string): DetailRow[] {
  const rows: DetailRow[] = [
    { label: p.status === "Refunded" ? "Monto devuelto" : "Monto", value: formatPesos(p.amount) },
    { label: "Estado", value: <StatusBadge label={PAYMENT_STATUS_LABEL[p.status] ?? p.status} /> },
    { label: "Tarjeta", value: cardLabel(p) },
    { label: "Nº de operación", value: p.providerPaymentId },
    { label: "Pagado el", value: p.paidAt ? formatDateTime(p.paidAt, timeZone) : null },
  ];

  if (p.status === "Refunded") {
    rows.push({ label: "Reembolsado el", value: p.refundedAt ? formatDateTime(p.refundedAt, timeZone) : null });
    return rows;
  }

  rows.push({ label: "Comisión de Optimeet", value: commissionLabel(p) });
  rows.push({ label: "Neto para la empresa", value: p.net === null ? null : formatPesos(p.net) });
  return rows;
}
