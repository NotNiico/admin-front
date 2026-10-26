import { ButtonBase, Tooltip, Typography, alpha } from "@mui/material";
import type { CalendarReservation } from "../services/dashboardEndpoints";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import dayjs from "dayjs";
import type { PlacedAllDay } from "../utils/calendarLayout";
import { eventSkin, eventTint } from "../utils/eventSkin";
import ReservationTooltipContent from "./ReservationTooltipContent";

interface CalendarAllDayBarProps {
  item: Pick<PlacedAllDay, "reservation" | "continuesBefore" | "continuesAfter">;
  timeZone: string;
  geometry: { top: number; height: number; left: string; width: string };
  onSelect: (reservation: CalendarReservation) => void;
}

const moment = (iso: string, timeZone: string) =>
  dayjs(iso).tz(timeZone).locale("es").format("ddd D MMM HH:mm").replace(/\./g, "");

export default function CalendarAllDayBar({ item, timeZone, geometry, onSelect }: CalendarAllDayBarProps) {
  const { reservation, continuesBefore, continuesAfter } = item;
  const pending = reservation.status === "Pending";
  const units = reservation.quantity && reservation.quantity > 1 ? ` × ${reservation.quantity}` : "";

  const tooltip = (
    <ReservationTooltipContent
      title={`${reservation.targetName}${units} · Préstamo por días`}
      lines={[
        `${moment(reservation.startTime, timeZone)} → ${moment(reservation.endTime, timeZone)}`,
        reservation.userFullName,
      ]}
      pending={pending}
      coworking={reservation.isCoworking}
    />
  );

  return (
    <Tooltip title={tooltip} placement="bottom-start" enterDelay={300}>
      <ButtonBase
        onClick={() => onSelect(reservation)}
        aria-label={`${reservation.targetName}${units}, préstamo por días, ${reservation.userFullName}${pending ? ", esperando tu decisión" : ""}`}
        sx={(theme) => ({
          ...geometry,
          ...eventSkin(theme, reservation),
          borderLeftWidth: continuesBefore ? "1px" : "3px",
          position: "absolute",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 0.5,
          px: 1,
          overflow: "hidden",
          textAlign: "left",
          transition: "background-color 150ms ease, box-shadow 150ms ease",
          "&:hover": { backgroundColor: alpha(eventTint(theme, reservation), 0.24) },
          "&.Mui-focusVisible": { boxShadow: `0 0 0 2px ${theme.palette.primary.main}` },
          borderTopLeftRadius: continuesBefore ? 0 : "6px",
          borderBottomLeftRadius: continuesBefore ? 0 : "6px",
          borderTopRightRadius: continuesAfter ? 0 : "6px",
          borderBottomRightRadius: continuesAfter ? 0 : "6px",
        })}
      >
        {continuesBefore && <ChevronLeftRoundedIcon sx={{ fontSize: 14, flexShrink: 0 }} />}
        <Typography variant="metaText" noWrap sx={{ fontWeight: 700, color: "text.primary", flex: 1, minWidth: 0 }}>
          {reservation.targetName}
          {units}
          <Typography component="span" variant="metaText" sx={{ fontWeight: 400, color: "text.secondary" }}>
            {" · "}
            {reservation.userFullName}
          </Typography>
        </Typography>
        {continuesAfter && <ChevronRightRoundedIcon sx={{ fontSize: 14, flexShrink: 0 }} />}
      </ButtonBase>
    </Tooltip>
  );
}
