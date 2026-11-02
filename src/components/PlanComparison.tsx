import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import StatusBadge from "./Badge";
import type { PlanDto } from "../services/subscriptionEndpoints";
import { PLAN_FEATURES, limitText, planPriceText } from "../utils/subscriptions";

interface PlanComparisonProps {
  plans: PlanDto[];
  currentPlanId: number;
}

const LIMIT_ROWS: { label: string; value: (p: PlanDto) => string }[] = [
  { label: "Precio", value: planPriceText },
  { label: "Espacios activos", value: (p) => limitText(p.maxSpaces) },
  { label: "Recursos activos", value: (p) => limitText(p.maxResources) },
  { label: "Usuarios", value: (p) => limitText(p.maxUsers) },
];

export default function PlanComparison({ plans, currentPlanId }: PlanComparisonProps) {
  const current = (p: PlanDto) => (p.id === currentPlanId ? { bgcolor: "action.selected" } : undefined);

  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell />
            {plans.map((p) => (
              <TableCell key={p.id} sx={current(p)}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {p.name}
                </Typography>
                {p.id === currentPlanId && (
                  <Typography variant="metaText" color="text.secondary">
                    Tu plan
                  </Typography>
                )}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {LIMIT_ROWS.map((row) => (
            <TableRow key={row.label}>
              <TableCell sx={{ color: "text.secondary" }}>{row.label}</TableCell>
              {plans.map((p) => (
                <TableCell key={p.id} sx={current(p)}>
                  {row.value(p)}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {PLAN_FEATURES.map((feature) => (
            <TableRow key={feature.key}>
              <TableCell sx={{ color: "text.secondary" }}>{feature.label}</TableCell>
              {plans.map((p) => (
                <TableCell key={p.id} sx={current(p)}>
                  <StatusBadge label={p[feature.key] ? "Sí" : "No"} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
