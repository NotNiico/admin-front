import { Box } from "@mui/material";
import type { ReactNode } from "react";

interface EntityThumbProps {
  src?: string | null;
  alt: string;
  /** Icon shown when the entity has no image. */
  fallback: ReactNode;
  size?: number;
}

/** Square thumbnail for a table row, with an icon fallback. */
export default function EntityThumb({
  src,
  alt,
  fallback,
  size = 44,
}: EntityThumbProps) {
  if (src) {
    return (
      <Box
        component="img"
        src={src}
        alt={alt}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        sx={{
          width: size,
          height: size,
          borderRadius: 1.5,
          objectFit: "cover",
          display: "block",
          flexShrink: 0,
          border: "1px solid",
          borderColor: "divider",
        }}
      />
    );
  }

  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: 1.5,
        bgcolor: "action.hover",
        color: "text.disabled",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        "& .MuiSvgIcon-root": { fontSize: 18 },
      }}
    >
      {fallback}
    </Box>
  );
}
