import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import {
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import type { PlanDto } from "../services/subscriptionEndpoints";
import { formatPesos } from "../utils/coworkingRates";
import { PLAN_FEATURES } from "../utils/subscriptions";

interface PlanComparisonProps {
  plans: PlanDto[];
  currentPlanId: number;
  selectedPlanId: number | null;
  onSelect: (planId: number) => void;
}

const limitLine = (max: number | null, singular: string, plural: string): string =>
  max === null ? `${plural[0].toUpperCase()}${plural.slice(1)} sin límite` : `Hasta ${max} ${max === 1 ? singular : plural}`;

function Line({ included, children }: { included: boolean; children: string }) {
  const Icon = included ? CheckRoundedIcon : RemoveRoundedIcon;
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <Icon sx={{ fontSize: 18, color: included ? "success.main" : "text.disabled" }} />
      <Typography variant="body2" color={included ? "text.primary" : "text.disabled"}>
        {children}
      </Typography>
    </Stack>
  );
}

export default function PlanComparison({ plans, currentPlanId, selectedPlanId, onSelect }: PlanComparisonProps) {
  return (
    <Grid container spacing={2} role="radiogroup" aria-label="Planes">
      {plans.map((p) => {
        const selected = p.id === selectedPlanId;
        const current = p.id === currentPlanId;

        return (
          <Grid key={p.id} size={{ xs: 12, sm: 6, md: plans.length >= 3 ? 4 : 6 }}>
            <Card
              sx={{
                height: 1,
                borderColor: selected ? "primary.main" : undefined,
                boxShadow: (theme) => (selected ? `0 0 0 1px ${theme.palette.primary.main}` : "none"),
                transition: "border-color 150ms ease, box-shadow 150ms ease",
              }}
            >
              <CardActionArea
                role="radio"
                aria-checked={selected}
                onClick={() => onSelect(p.id)}
                sx={{ height: 1, display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start" }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack spacing={2}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", minHeight: 24 }}>
                      <Typography variant="h4" component="h3" sx={{ flexGrow: 1 }}>
                        {p.name}
                      </Typography>
                      {current && <Chip variant="tag" label="Tu plan" />}
                      {selected && <CheckCircleRoundedIcon color="primary" sx={{ fontSize: 22 }} />}
                    </Stack>

                    <Stack direction="row" spacing={0.75} sx={{ alignItems: "baseline" }}>
                      <Typography variant="h2" component="p">
                        {formatPesos(p.monthlyPrice)}
                      </Typography>
                      <Typography variant="metaText">por mes</Typography>
                    </Stack>

                    <Divider />

                    <Stack spacing={1}>
                      <Line included>{limitLine(p.maxSpaces, "espacio activo", "espacios activos")}</Line>
                      <Line included>{limitLine(p.maxResources, "recurso activo", "recursos activos")}</Line>
                      <Line included>{limitLine(p.maxUsers, "usuario", "usuarios")}</Line>
                      {PLAN_FEATURES.map((feature) => (
                        <Line key={feature.key} included={p[feature.key]}>
                          {feature.label}
                        </Line>
                      ))}
                    </Stack>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
}
