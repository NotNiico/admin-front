import {
  Paper,
  Radio,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import StatusBadge from "./Badge";
import type { PlanDto } from "../services/subscriptionEndpoints";
import { PLAN_FEATURES, limitText, planPriceText } from "../utils/subscriptions";

interface PlanComparisonProps {
  plans: PlanDto[];
  currentPlanId: number;
  selectedPlanId: number | null;
  onSelect: (planId: number) => void;
}

const LIMIT_ROWS: { label: string; value: (p: PlanDto) => string }[] = [
  { label: "Precio", value: planPriceText },
  { label: "Espacios activos", value: (p) => limitText(p.maxSpaces) },
  { label: "Recursos activos", value: (p) => limitText(p.maxResources) },
  { label: "Usuarios", value: (p) => limitText(p.maxUsers) },
];

export default function PlanComparison({ plans, currentPlanId, selectedPlanId, onSelect }: PlanComparisonProps) {
  const column = (p: PlanDto) => ({
    cursor: "pointer",
    bgcolor: p.id === selectedPlanId ? "action.selected" : undefined,
    "&:hover": { bgcolor: p.id === selectedPlanId ? "action.selected" : "action.hover" },
  });

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell />
            {plans.map((p) => (
              <TableCell key={p.id} sx={column(p)} onClick={() => onSelect(p.id)}>
                <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                  <Radio
                    size="small"
                    checked={p.id === selectedPlanId}
                    onChange={() => onSelect(p.id)}
                    slotProps={{ input: { "aria-label": `Elegir el plan ${p.name}` } }}
                    sx={{ p: 0.5 }}
                  />
                  <Stack>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {p.name}
                    </Typography>
                    {p.id === currentPlanId && (
                      <Typography variant="metaText" color="text.secondary">
                        Tu plan
                      </Typography>
                    )}
                  </Stack>
                </Stack>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {LIMIT_ROWS.map((row) => (
            <TableRow key={row.label}>
              <TableCell sx={{ color: "text.secondary" }}>{row.label}</TableCell>
              {plans.map((p) => (
                <TableCell key={p.id} sx={column(p)} onClick={() => onSelect(p.id)}>
                  {row.value(p)}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {PLAN_FEATURES.map((feature) => (
            <TableRow key={feature.key}>
              <TableCell sx={{ color: "text.secondary" }}>{feature.label}</TableCell>
              {plans.map((p) => (
                <TableCell key={p.id} sx={column(p)} onClick={() => onSelect(p.id)}>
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
