import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Typography,
  List,
  ListItemButton,
  Divider,
  Avatar,
  alpha,
} from "@mui/material";
import { useAuth } from "../context/auth";
import { usePendingApprovals } from "../context/pendingApprovals";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import MeetingRoomRoundedIcon from "@mui/icons-material/MeetingRoomRounded";
import WidgetsRoundedIcon from "@mui/icons-material/WidgetsRounded";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PeopleRoundedIcon from "@mui/icons-material/PeopleRounded";
import SellRoundedIcon from "@mui/icons-material/SellRounded";
import CorporateFareRoundedIcon from "@mui/icons-material/CorporateFareRounded";
import type { SvgIconComponent } from "@mui/icons-material";

interface NavItem {
  label: string;
  path: string;
  Icon: SvgIconComponent;
  badge?: boolean;
}
const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", Icon: DashboardRoundedIcon },
  { label: "Espacios", path: "/espacios", Icon: MeetingRoomRoundedIcon },
  { label: "Recursos", path: "/recursos", Icon: WidgetsRoundedIcon },
  { label: "Reservas", path: "/reservas", Icon: EventNoteRoundedIcon },
  {
    label: "Aprobaciones",
    path: "/aprobaciones",
    Icon: CheckCircleRoundedIcon,
    badge: true,
  },
  { label: "Usuarios", path: "/usuarios", Icon: PeopleRoundedIcon },
  { label: "Tarifas", path: "/tarifas", Icon: SellRoundedIcon },
];

const SUPER_ADMIN_ITEMS: NavItem[] = [
  { label: "Organizaciones", path: "/super-admin", Icon: CorporateFareRoundedIcon },
];

// Sidebar siempre usa fondo oscuro (independiente del modo)
const SIDEBAR_BG = "linear-gradient(180deg, #35629E 0%, #2C3699 100%)";
const ACTIVE_BG = "rgba(255,255,255,0.12)";
const ACTIVE_BORDER = "#4A36A8";
const TEXT_ACTIVE = "#FFFFFF";
const TEXT_INACTIVE = "rgba(255,255,255,0.58)";
const ICON_ACTIVE = "#A5C8FF";
const ICON_INACTIVE = "rgba(255,255,255,0.45)";

export default function Sidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout, isSuperAdmin } = useAuth();
  const { count: pendingApprovals } = usePendingApprovals();
  const navItems = isSuperAdmin() ? SUPER_ADMIN_ITEMS : NAV_ITEMS;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const userInitial = user?.fullName?.charAt(0).toUpperCase() ?? "U";

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        background: SIDEBAR_BG,
        display: "flex",
        flexDirection: "column",
      }}
    >

      {/* TODO: Reemplzar con logo real svg cuando lo este*/}
      {/* Logo */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 2.5,
          pt: 2.5,
          pb: 2,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            background: "linear-gradient(135deg, #4A36A8 0%, #359492 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(74,54,168,0.5)",
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{ color: "#fff", fontWeight: 800, fontSize: 16, lineHeight: 1 }}
          >
            O
          </Typography>
        </Box>
        <Box>
          <Typography
            sx={{
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              lineHeight: 1.2,
            }}
          >
            Optimeet
          </Typography>
          <Typography
            sx={{
              color: "rgba(255,255,255,0.45)",
              fontSize: 10.5,
              fontWeight: 400,
            }}
          >
            Panel de gestión
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", mx: 2, mb: 1.5 }} />

      {/* Nav */}
      <List sx={{ px: 1.5, flexGrow: 1, py: 0 }}>
        <Typography
          sx={{
            color: "rgba(255,255,255,0.3)",
            fontSize: 10.5,
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            px: 1.5,
            pb: 1,
          }}
        >
          Menú
        </Typography>

        {navItems.map(({ label, path, Icon, badge }) => {
          const active = pathname === path;

          return (
            <ListItemButton
              key={label}
              onClick={() => navigate(path)}
              sx={{
                borderRadius: 1.5,
                mb: 0.5,
                px: 3,
                py: 1.5,
                borderLeft: `2px solid ${active ? ACTIVE_BORDER : "transparent"}`,
                bgcolor: active ? ACTIVE_BG : "transparent",
                cursor: "pointer",
                "&:hover": {
                  bgcolor: active ? ACTIVE_BG : "rgba(255,255,255,0.06)",
                },
                transition: "all 150ms ease",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  width: "100%",
                }}
              >
                <Icon
                  sx={{
                    fontSize: 18,
                    color: active ? ICON_ACTIVE : ICON_INACTIVE,
                    flexShrink: 0,
                    transition: "color 150ms ease",
                  }}
                />
                <Typography
                  sx={{
                    color: active ? TEXT_ACTIVE : TEXT_INACTIVE,
                    fontSize: 16,
                    fontWeight: active ? 600 : 400,
                    flexGrow: 1,
                    transition: "all 150ms ease",
                  }}
                >
                  {label}
                </Typography>
                {badge && pendingApprovals > 0 && (
                  <Box
                    aria-label={`${pendingApprovals} solicitud${pendingApprovals !== 1 ? "es" : ""} pendiente${pendingApprovals !== 1 ? "s" : ""}`}
                    sx={{
                      minWidth: 18,
                      height: 18,
                      px: 0.5,
                      borderRadius: "9px",
                      bgcolor: "#EF4444",
                      boxShadow: "0 0 6px rgba(239,68,68,0.7)",
                      color: "#fff",
                      fontSize: 11,
                      fontWeight: 700,
                      lineHeight: 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {pendingApprovals > 99 ? "99+" : pendingApprovals}
                  </Box>
                )}
              </Box>
            </ListItemButton>
          );
        })}
      </List>

      {/* User footer */}
      <Box sx={{ px: 2, pb: 2.5 }}>
        <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", mb: 2 }} />
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            p: 1.25,
            borderRadius: 2,
            bgcolor: "rgba(255,255,255,0.06)",
            cursor: "pointer",
            transition: "background 150ms ease",
            "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
          }}
        >
          <Avatar
            sx={{
              width: 32,
              height: 32,
              background: `linear-gradient(135deg, ${alpha("#4A36A8", 0.9)} 0%, ${alpha("#359492", 0.9)} 100%)`,
              fontSize: 13,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {userInitial}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              noWrap
              sx={{
                color: "#fff",
                fontSize: 12.5,
                fontWeight: 600,
                lineHeight: 1.3,
              }}
            >
              {user?.fullName ?? "Usuario"}
            </Typography>
            <Typography
              onClick={handleLogout}
              sx={{
                color: "rgba(255,255,255,0.4)",
                fontSize: 11,
                lineHeight: 1.3,
                cursor: "pointer",
                "&:hover": { color: "rgba(255,255,255,0.7)" },
              }}
            >
              Cerrar sesión
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
