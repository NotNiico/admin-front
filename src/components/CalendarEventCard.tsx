import { Box, Stack, Tooltip, Typography, alpha } from "@mui/material";
import MeetingRoomRoundedIcon from "@mui/icons-material/MeetingRoomRounded";
import WidgetsRoundedIcon from "@mui/icons-material/WidgetsRounded";
import type { CalendarReservation } from "../services/dashboardEndpoints";
import { clockIn } from "../utils/calendar";
import { eventSkin, eventTint } from "../utils/eventSkin";

const FULL_CARD_HEIGHT = 64;
const TWO_LINE_HEIGHT = 40;

interface CalendarEventCardProps {
  reservation: CalendarReservation;
  timeZone: string;
  height: number;
  showType: boolean;
  geometry: { top: number; height: number; left: string; width: string };
}

export default function CalendarEventCard({ reservation, timeZone, height, showType, geometry }: CalendarEventCardProps) {
  const pending = reservation.status === "Pending";
  const time = `${clockIn(reservation.startTime, timeZone)} – ${clockIn(reservation.endTime, timeZone)}`;
  const TypeIcon = reservation.type === "Resource" ? WidgetsRoundedIcon : MeetingRoomRoundedIcon;
  const typeLabel = reservation.type === "Resource" ? "Recurso" : "Espacio";

  const tooltip = (
    <Stack spacing={0.25}>
      <Typography variant="metaText" sx={{ fontWeight: 700 }}>
        {reservation.targetName} · {typeLabel}
      </Typography>
      <Typography variant="metaText">{time}</Typography>
      <Typography variant="metaText">{reservation.userFullName}</Typography>
      {pending && <Typography variant="metaText">Esperando tu decisión</Typography>}
    </Stack>
  );

  const title = (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", minWidth: 0 }}>
      {showType && <TypeIcon sx={{ fontSize: 13, color: "text.secondary", flexShrink: 0 }} />}
      <Typography variant="metaText" noWrap sx={{ fontWeight: 700, color: "text.primary" }}>
        {reservation.targetName}
      </Typography>
    </Stack>
  );

  return (
    <Tooltip title={tooltip} placement="right" enterDelay={300}>
      <Box
        sx={(theme) => ({
          ...geometry,
          ...eventSkin(theme, pending),
          position: "absolute",
          borderRadius: "6px",
          overflow: "hidden",
          zIndex: 1,
          px: 1,
          py: height >= TWO_LINE_HEIGHT ? 0.75 : 0.25,
          display: "flex",
          flexDirection: "column",
          justifyContent: height >= TWO_LINE_HEIGHT ? "flex-start" : "center",
        })}
      >
        {height >= FULL_CARD_HEIGHT ? (
          <>
            <Typography
              variant="metaText"
              noWrap
              sx={(theme) => ({
                fontWeight: 600,
                color: "inherit",
                pb: 0.5,
                mb: 0.5,
                borderBottom: `1px dashed ${alpha(eventTint(theme, pending), 0.45)}`,
              })}
            >
              {time}
            </Typography>
            {title}
            <Typography variant="metaText" noWrap sx={{ color: "text.secondary" }}>
              {reservation.userFullName}
            </Typography>
          </>
        ) : height >= TWO_LINE_HEIGHT ? (
          <>
            <Typography variant="metaText" noWrap sx={{ fontWeight: 600, color: "inherit" }}>
              {time}
            </Typography>
            {title}
          </>
        ) : (
          <Typography variant="metaText" noWrap sx={{ fontWeight: 700, color: "text.primary" }}>
            {clockIn(reservation.startTime, timeZone)} {reservation.targetName}
          </Typography>
        )}
      </Box>
    </Tooltip>
  );
}
