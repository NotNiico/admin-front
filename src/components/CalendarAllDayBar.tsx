import { Box, Stack, Tooltip, Typography } from "@mui/material";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import dayjs from "dayjs";
import type { PlacedAllDay } from "../utils/calendarLayout";
import { eventSkin } from "../utils/eventSkin";

interface CalendarAllDayBarProps {
  item: Pick<PlacedAllDay, "reservation" | "continuesBefore" | "continuesAfter">;
  timeZone: string;
  geometry: { top: number; height: number; left: string; width: string };
}

const moment = (iso: string, timeZone: string) =>
  dayjs(iso).tz(timeZone).locale("es").format("ddd D MMM HH:mm").replace(/\./g, "");

export default function CalendarAllDayBar({ item, timeZone, geometry }: CalendarAllDayBarProps) {
  const { reservation, continuesBefore, continuesAfter } = item;
  const pending = reservation.status === "Pending";
  const units = reservation.quantity && reservation.quantity > 1 ? ` × ${reservation.quantity}` : "";

  const tooltip = (
    <Stack spacing={0.25}>
      <Typography variant="metaText" sx={{ fontWeight: 700 }}>
        {reservation.targetName}
        {units} · Préstamo por días
      </Typography>
      <Typography variant="metaText">
        {moment(reservation.startTime, timeZone)} → {moment(reservation.endTime, timeZone)}
      </Typography>
      <Typography variant="metaText">{reservation.userFullName}</Typography>
      {pending && <Typography variant="metaText">Esperando tu decisión</Typography>}
    </Stack>
  );

  return (
    <Tooltip title={tooltip} placement="bottom-start" enterDelay={300}>
      <Box
        sx={(theme) => ({
          ...geometry,
          ...eventSkin(theme, pending),
          borderLeftWidth: continuesBefore ? "1px" : "3px",
          position: "absolute",
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          px: 1,
          overflow: "hidden",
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
      </Box>
    </Tooltip>
  );
}
