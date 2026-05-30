import { useState } from "react";
import {
  Box,
  Grid,
  Drawer,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Tooltip,
  useTheme,
} from "@mui/material";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import { useThemeMode } from "../theme/ThemeContext";

const SIDEBAR_WIDTH = 350;
const MOBILE_APPBAR_HEIGHT = 56;

export default function AdminLayout({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const { mode, toggle } = useThemeMode();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isLight = mode === "light";

  return (
    <Box
      sx={{ width: "100%", minHeight: "100vh", bgcolor: "background.default" }}
    >
      {/*  Mobile AppBar  */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          display: { xs: "flex", md: "none" },
          background: "linear-gradient(90deg, #35629E 0%, #2C3699 100%)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          zIndex: theme.zIndex.drawer + 1,
          height: MOBILE_APPBAR_HEIGHT,
        }}
      >
        <Toolbar
          sx={{
            minHeight: `${MOBILE_APPBAR_HEIGHT}px !important`,
            px: 2,
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton
              onClick={() => setDrawerOpen(true)}
              sx={{ color: "#fff", p: 1 }}
              aria-label="Abrir menú"
            >
              <MenuRoundedIcon />
            </IconButton>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: 1.5,
                background: "linear-gradient(135deg, #4A36A8 0%, #359492 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: 13 }}>
                O
              </Typography>
            </Box>
            <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>
              Optimeet
            </Typography>
          </Box>
          <Tooltip title={isLight ? "Modo oscuro" : "Modo claro"}>
            <IconButton
              onClick={toggle}
              sx={{ color: "rgba(255,255,255,0.75)" }}
            >
              {isLight ? (
                <DarkModeRoundedIcon fontSize="small" />
              ) : (
                <LightModeRoundedIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/*  Mobile Drawer  */}
      <Drawer
        variant="temporary"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: SIDEBAR_WIDTH,
            boxSizing: "border-box",
            border: "none",
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            p: 0.5,
            bgcolor: "#35629E",
          }}
        >
          <IconButton
            onClick={() => setDrawerOpen(false)}
            sx={{ color: "rgba(255,255,255,0.6)" }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Box>
        <Sidebar />
      </Drawer>

      {/*  Main Grid  */}
      <Grid
        container
        sx={{
          width: "100%",
          minHeight: "100vh",
          flexWrap: { xs: "wrap", md: "nowrap" },
        }}
      >
        <Grid
          size={{ xs: 12, md: 2 }}
          sx={{
            display: { xs: "none", md: "flex" },
            flexShrink: 0,
            width: { md: `${SIDEBAR_WIDTH}px !important` },
            maxWidth: { md: `${SIDEBAR_WIDTH}px !important` },
            flexBasis: { md: `${SIDEBAR_WIDTH}px !important` },
          }}
        >
          <Sidebar />
        </Grid>

        {/* Contenido */}
        <Grid
          size={{ xs: 12, md: 10 }}
          sx={{
            display: "flex",
            flexDirection: "column",
            flexGrow: 1,
            minWidth: 0,
            pt: { xs: `${MOBILE_APPBAR_HEIGHT}px`, md: 0 },
          }}
        >
          {children}
        </Grid>
      </Grid>
    </Box>
  );
}
