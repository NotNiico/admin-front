import { alpha } from "@mui/material";
import type { Theme } from "@mui/material/styles";

export const eventTint = (theme: Theme, pending: boolean) =>
  theme.palette[pending ? "warning" : "success"].main;

export const eventSkin = (theme: Theme, pending: boolean) => {
  const tint = eventTint(theme, pending);
  return {
    backgroundColor: alpha(tint, 0.14),
    border: `1px ${pending ? "dashed" : "solid"} ${alpha(tint, 0.5)}`,
    borderLeft: `3px solid ${tint}`,
    color: tint,
  };
};
