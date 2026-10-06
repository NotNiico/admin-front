import { Stack, Typography } from "@mui/material";

interface ReservationTooltipContentProps {
  title: string;
  lines: string[];
  pending: boolean;
}

export default function ReservationTooltipContent({ title, lines, pending }: ReservationTooltipContentProps) {
  return (
    <Stack spacing={0.25}>
      <Typography variant="caption" sx={{ fontWeight: 700, color: "inherit" }}>
        {title}
      </Typography>
      {lines.map((line) => (
        <Typography key={line} variant="caption" sx={{ color: "inherit", opacity: 0.85 }}>
          {line}
        </Typography>
      ))}
      {pending && (
        <Typography variant="caption" sx={{ color: "inherit", fontWeight: 600 }}>
          Esperando tu decisión
        </Typography>
      )}
    </Stack>
  );
}
