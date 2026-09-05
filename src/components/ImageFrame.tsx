import { Backdrop, Box, CircularProgress } from "@mui/material";
import type { ReactNode } from "react";

interface ImageFrameProps {
  filled: boolean;
  busy?: boolean;
  children: ReactNode;
}

export default function ImageFrame({
  filled,
  busy = false,
  children,
}: ImageFrameProps) {
  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        aspectRatio: "16 / 10",
        borderRadius: 2,
        overflow: "hidden",
        border: filled ? "1px solid" : "1px dashed",
        borderColor: "divider",
        bgcolor: "action.hover",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 1,
      }}
    >
      {children}
      <Backdrop open={busy} sx={{ position: "absolute", zIndex: 1 }}>
        <CircularProgress size={28} sx={{ color: "common.white" }} />
      </Backdrop>
    </Box>
  );
}
