import { Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { BarChart } from "@mui/x-charts/BarChart";
import type { TrendBucketDto, TrendGranularity } from "../../services/reportEndpoints";
import { TREND_TITLE, trendLabel } from "../../utils/reports";
import ReportSection from "./ReportSection";

const CHART_HEIGHT = 280;

interface ReservationsTrendProps {
  buckets: TrendBucketDto[];
  granularity: TrendGranularity;
}

export default function ReservationsTrend({ buckets, granularity }: ReservationsTrendProps) {
  const { palette } = useTheme();
  const empty = buckets.every((b) => b.confirmed + b.pending + b.cancelled + b.rejected + b.expired === 0);

  const series = [
    { label: "Confirmadas", color: palette.success.main, data: buckets.map((b) => b.confirmed) },
    { label: "Pendientes", color: palette.info.main, data: buckets.map((b) => b.pending) },
    { label: "Canceladas", color: palette.text.disabled, data: buckets.map((b) => b.cancelled) },
    { label: "Rechazadas", color: palette.error.main, data: buckets.map((b) => b.rejected) },
    { label: "Vencidas", color: palette.warning.main, data: buckets.map((b) => b.expired) },
  ].filter((s) => s.data.some((value) => value > 0));

  return (
    <ReportSection title={TREND_TITLE[granularity]} help="Según el día en que empieza cada reserva.">
      {empty ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          No hay reservas en el período.
        </Typography>
      ) : (
        <BarChart
          height={CHART_HEIGHT}
          xAxis={[{ scaleType: "band", data: buckets.map((b) => trendLabel(b.start, granularity)) }]}
          yAxis={[{ tickMinStep: 1 }]}
          series={series.map((s) => ({ ...s, stack: "total" }))}
        />
      )}
    </ReportSection>
  );
}
