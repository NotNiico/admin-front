import { Link as RouterLink } from "react-router-dom";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";
import { Button, Divider, Paper, Stack, Typography } from "@mui/material";
import type { SubscriptionDto } from "../services/subscriptionEndpoints";

interface FirstStepsProps {
  subscription: SubscriptionDto;
  onChoosePlan: () => void;
}

export default function FirstSteps({ subscription, onChoosePlan }: FirstStepsProps) {
  const steps = [
    {
      title: "Cargá un espacio",
      detail: "Una sala, un escritorio o un puesto que tu equipo pueda reservar.",
      done: subscription.usage.spaces.used > 0,
      action: (
        <Button component={RouterLink} to="/espacios" size="small" variant="outlined">
          Ir a Espacios
        </Button>
      ),
    },
    {
      title: "Invitá a tu equipo",
      detail: "Los empleados reservan desde la app móvil con el email al que les llega la invitación.",
      done: subscription.usage.users.used > 1,
      action: (
        <Button component={RouterLink} to="/usuarios" size="small" variant="outlined">
          Ir a Usuarios
        </Button>
      ),
    },
    {
      title: "Elegí un plan",
      detail: "Podés hacerlo cuando quieras durante la prueba; el cobro empieza ese día.",
      done: false,
      action: (
        <Button size="small" variant="outlined" onClick={onChoosePlan}>
          Ver planes
        </Button>
      ),
    },
  ];

  return (
    <Stack spacing={1.5}>
      <Typography variant="sectionLabel">Primeros pasos</Typography>
      <Paper>
        <Stack divider={<Divider />}>
          {steps.map((step) => (
            <Stack
              key={step.title}
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ px: 2, py: 1.5, alignItems: { xs: "flex-start", sm: "center" } }}
            >
              <Stack direction="row" spacing={1.5} sx={{ flexGrow: 1, alignItems: "flex-start" }}>
                {step.done ? (
                  <CheckCircleRoundedIcon color="success" fontSize="small" sx={{ mt: "2px" }} />
                ) : (
                  <RadioButtonUncheckedRoundedIcon color="disabled" fontSize="small" sx={{ mt: "2px" }} />
                )}
                <Stack>
                  <Typography variant="body2" color={step.done ? "text.secondary" : "text.primary"}>
                    {step.title}
                  </Typography>
                  <Typography variant="metaText" color="text.secondary">
                    {step.detail}
                  </Typography>
                </Stack>
              </Stack>
              {!step.done && step.action}
            </Stack>
          ))}
        </Stack>
      </Paper>
    </Stack>
  );
}
