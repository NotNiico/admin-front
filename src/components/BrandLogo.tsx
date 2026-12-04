import { Box } from "@mui/material";

const RADIUS_RATIO = 0.44;

const SEATS = [
  [102, 60],
  [81, 96.4],
  [39, 96.4],
  [18, 60],
  [39, 23.6],
];

interface BrandLogoProps {
  size?: number;
  withShadow?: boolean;
}

export default function BrandLogo({
  size = 36,
  withShadow = false,
}: BrandLogoProps) {
  return (
    <Box
      component="svg"
      viewBox="0 0 120 120"
      aria-hidden
      sx={(theme) => ({
        width: size,
        height: size,
        borderRadius: `${Math.round(size * RADIUS_RATIO)}px`,
        background: theme.palette.brand.logoGradient,
        boxShadow: withShadow ? theme.palette.brand.logoShadow : "none",
        color: "common.white",
        display: "block",
        flexShrink: 0,
        "& .accent": { color: theme.palette.brand.logoAccent },
      })}
    >
      <circle cx="60" cy="60" r="22" fill="none" stroke="currentColor" strokeWidth="11" />
      <path className="accent" d="M60 38 A22 22 0 0 1 82 60" fill="none" stroke="currentColor" strokeWidth="11" />
      {SEATS.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" fill="currentColor" />
      ))}
      <circle className="accent" cx="81" cy="23.6" r="6" fill="currentColor" />
    </Box>
  );
}
