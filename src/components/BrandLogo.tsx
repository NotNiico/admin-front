import { Box, Typography } from "@mui/material";

const FONT_RATIO = 0.45;
const RADIUS_RATIO = 0.44;

interface BrandLogoProps {
  size?: number;
  withShadow?: boolean;
}

export default function BrandLogo({
  size = 36,
  withShadow = false,
}: BrandLogoProps) {
  const fontSize = Math.round(size * FONT_RATIO);

  return (
    <Box
      aria-hidden
      sx={(theme) => ({
        width: size,
        height: size,
        borderRadius: `${Math.round(size * RADIUS_RATIO)}px`,
        background: theme.palette.brand.logoGradient,
        boxShadow: withShadow ? theme.palette.brand.logoShadow : "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      })}
    >
      <Typography
        sx={{
          color: "common.white",
          fontWeight: 800,
          fontSize: `${fontSize}px`,
          lineHeight: `${fontSize}px`,
        }}
      >
        O
      </Typography>
    </Box>
  );
}
