import { Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { PieChart } from "@mui/x-charts/PieChart";
import type { ApprovalOutcomesDto } from "../../services/reportEndpoints";
import { formatRate, formatResponseTime } from "../../utils/reports";
import ReportSection from "./ReportSection";

const CHART_HEIGHT = 200;
const INNER_RADIUS = 50;

export default function ApprovalOutcomes({ approvals }: { approvals: ApprovalOutcomesDto }) {
  const { palette } = useTheme();
  const total = approvals.approved + approvals.rejected + approvals.expired + approvals.pending;

  const slices = [
    { id: "approved", label: "Aprobadas", value: approvals.approved, color: palette.success.main },
    { id: "rejected", label: "Rechazadas", value: approvals.rejected, color: palette.error.main },
    { id: "expired", label: "Vencidas", value: approvals.expired, color: palette.warning.main },
    { id: "pending", label: "Pendientes", value: approvals.pending, color: palette.info.main },
  ].filter((s) => s.value > 0);

  return (
    <ReportSection title="Solicitudes de aprobación" help="Cómo se resolvieron las reservas que pedían aprobación.">
      {total === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          No hubo solicitudes en el período.
        </Typography>
      ) : (
        <Stack spacing={1} sx={{ mt: 1 }}>
          <PieChart height={CHART_HEIGHT} series={[{ data: slices, innerRadius: INNER_RADIUS }]} />
          <Typography variant="body2">
            {approvals.approvalRate !== null && (
              <>
                Se aprobó el <strong>{formatRate(approvals.approvalRate)}</strong> de las solicitudes resueltas.{" "}
              </>
            )}
            {approvals.medianResponseMinutes !== null && (
              <>
                La respuesta típica tardó <strong>{formatResponseTime(approvals.medianResponseMinutes)}</strong>.
              </>
            )}
          </Typography>
        </Stack>
      )}
    </ReportSection>
  );
}
