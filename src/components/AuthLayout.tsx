import { Box, Divider, Grid, Typography } from "@mui/material";
import type { ReactNode } from "react";
import BrandLogo from "./BrandLogo";
import Background from "../assets/LoginBackground.jpg";

const MOBILE_BACKGROUND = Background;
const FORM_MAX_WIDTH = 440;

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Grid container sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Grid
        size={{ xs: 12, md: 6.5 }}
        sx={{
          display: { xs: "none", md: "block" },
          backgroundImage: `url(${Background})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <Grid
        size={{ xs: 12, md: 5.5 }}
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: { md: "center" },
          alignItems: { md: "center" },
          px: { xs: 0, md: 4 },
          py: { xs: 0, md: 4 },
        }}
      >
        <Box
          component="img"
          src={MOBILE_BACKGROUND}
          alt=""
          sx={{
            display: { xs: "block", md: "none" },
            width: "100%",
            maxHeight: "32vh",
            objectFit: "cover",
            flexShrink: 0,
          }}
        />

        <Box
          sx={{
            width: "100%",
            maxWidth: { md: FORM_MAX_WIDTH },
            bgcolor: { xs: "background.paper", md: "transparent" },
            borderRadius: { xs: "20px 20px 0 0", md: 0 },
            mt: { xs: -2.5, md: 0 },
            flexGrow: { xs: 1, md: 0 },
            px: { xs: 3, sm: 20, md: 0 },
            pt: { xs: 4, sm: 5, md: 0 },
            pb: { xs: 3, md: 0 },
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              mb: 4,
            }}
          >
            <BrandLogo size={36} />
            <Typography variant="pageTitle">Optimeet</Typography>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {children}
        </Box>
      </Grid>
    </Grid>
  );
}
