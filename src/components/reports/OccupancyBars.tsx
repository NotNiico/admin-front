import { LinearProgress, Stack, Typography } from "@mui/material";
import type { TargetOccupancyDto } from "../../services/reportEndpoints";
import { formatRate, occupancyDetail, occupancyReading } from "../../utils/reports";
import ReportSection from "./ReportSection";

interface OccupancyBarsProps {
  title: string;
  help: string;
  targets: TargetOccupancyDto[];
  emptyText: string;
  one: string;
  many: string;
}

export default function OccupancyBars({ title, help, targets, emptyText, one, many }: OccupancyBarsProps) {
  const reading = occupancyReading(targets, one, many);

  return (
    <ReportSection title={title} help={help}>
      {targets.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          {emptyText}
        </Typography>
      ) : (
        <Stack spacing={1.5} sx={{ mt: 2 }}>
          {targets.map((t) => (
            <Stack key={t.id} spacing={0.5}>
              <Stack direction="row" spacing={2} sx={{ justifyContent: "space-between", alignItems: "baseline" }}>
                <Typography variant="body2" noWrap>
                  {t.name}
                  {!t.isActive && " (inactivo)"}
                </Typography>
                <Typography variant="metaText" color="text.secondary" noWrap>
                  {t.occupancy === null
                    ? "Sin horario en el período"
                    : `${formatRate(t.occupancy)} · ${occupancyDetail(t)}`}
                </Typography>
              </Stack>
              <LinearProgress variant="determinate" value={(t.occupancy ?? 0) * 100} />
            </Stack>
          ))}
          {reading && (
            <Typography variant="body2" color="text.secondary">
              {reading}
            </Typography>
          )}
        </Stack>
      )}
    </ReportSection>
  );
}
