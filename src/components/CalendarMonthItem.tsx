import { ButtonBase, Tooltip, Typography, alpha } from "@mui/material";
import type { CalendarReservation } from "../services/dashboardEndpoints";
import { clockIn } from "../utils/calendar";
import { MONTH_ITEM_HEIGHT } from "../utils/calendarLayout";
import { eventSkin, eventTint } from "../utils/eventSkin";
import ReservationTooltipContent from "./ReservationTooltipContent";

interface CalendarMonthItemProps {
  reservation: CalendarReservation;
  timeZone: string;
  onSelect: (reservation: CalendarReservation) => void;
}

export default function CalendarMonthItem({ reservation, timeZone, onSelect }: CalendarMonthItemProps) {
  const pending = reservation.status === "Pending";
  const start = clockIn(reservation.startTime, timeZone);
  const time = `${start} – ${clockIn(reservation.endTime, timeZone)}`;
  const typeLabel = reservation.type === "Resource" ? "Recurso" : "Espacio";

  return (
    <Tooltip
      title={
        <ReservationTooltipContent
          title={`${reservation.targetName} · ${typeLabel}`}
          lines={[time, reservation.userFullName]}
          pending={pending}
          coworking={reservation.isCoworking}
        />
      }
      placement="right"
      enterDelay={300}
    >
      <ButtonBase
        onClick={() => onSelect(reservation)}
        aria-label={`${reservation.targetName}, ${time}, ${reservation.userFullName}${pending ? ", esperando tu decisión" : ""}`}
        sx={(theme) => ({
          ...eventSkin(theme, reservation),
          height: `${MONTH_ITEM_HEIGHT - 2}px`,
          width: "100%",
          justifyContent: "flex-start",
          gap: 0.5,
          px: 0.75,
          borderRadius: "4px",
          overflow: "hidden",
          textAlign: "left",
          transition: "background-color 150ms ease",
          "&:hover": { backgroundColor: alpha(eventTint(theme, reservation), 0.24) },
          "&.Mui-focusVisible": { boxShadow: `0 0 0 2px ${theme.palette.primary.main}` },
        })}
      >
        <Typography variant="metaText" noWrap sx={{ fontWeight: 700, color: "inherit", flexShrink: 0 }}>
          {start}
        </Typography>
        <Typography variant="metaText" noWrap sx={{ color: "text.primary", minWidth: 0 }}>
          {reservation.targetName}
        </Typography>
      </ButtonBase>
    </Tooltip>
  );
}
