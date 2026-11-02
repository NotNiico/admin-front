import { LinearProgress, Paper, Stack, Typography } from "@mui/material";
import type { PlanUsageItemDto, SubscriptionDto } from "../services/subscriptionEndpoints";

function UsageRow({ label, item, detail }: { label: string; item: PlanUsageItemDto; detail?: string }) {
  const value = item.max === null || item.max === 0 ? 0 : Math.min(100, (item.used / item.max) * 100);

  return (
    <Stack spacing={0.75}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", gap: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }} color={item.atLimit ? "warning.main" : "text.primary"}>
          {item.max === null ? `${item.used} · sin límite` : `${item.used} de ${item.max}`}
        </Typography>
      </Stack>
      {item.max !== null && (
        <LinearProgress variant="determinate" value={value} color={item.atLimit ? "warning" : "primary"} />
      )}
      {detail && (
        <Typography variant="metaText" color="text.secondary">
          {detail}
        </Typography>
      )}
    </Stack>
  );
}

export default function PlanUsage({ usage }: { usage: SubscriptionDto["usage"] }) {
  return (
    <Paper sx={{ p: 2.5 }}>
      <Stack spacing={2.5}>
        <UsageRow label="Espacios activos" item={usage.spaces} />
        <UsageRow label="Recursos activos" item={usage.resources} />
        <UsageRow
          label="Usuarios"
          item={usage.users}
          detail={`${usage.activeUsers} activos y ${usage.invitedUsers} con la invitación pendiente`}
        />
      </Stack>
    </Paper>
  );
}
