import { Typography, alpha } from "@mui/material";

export default function NowBadge({ clock }: { clock: string }) {
  return (
    <Typography
      variant="metaText"
      sx={(theme) => ({
        bgcolor: "primary.main",
        color: "primary.contrastText",
        fontWeight: 700,
        lineHeight: "16px",
        px: 0.75,
        py: "2px",
        borderRadius: "10px",
        whiteSpace: "nowrap",
        "@keyframes nowGlow": {
          "0%, 100%": { boxShadow: `0 0 0 0 ${alpha(theme.palette.primary.main, 0.4)}` },
          "50%": { boxShadow: `0 0 0 5px ${alpha(theme.palette.primary.main, 0)}` },
        },
        animation: "nowGlow 3s ease-in-out infinite",
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
      })}
    >
      {clock}
    </Typography>
  );
}
