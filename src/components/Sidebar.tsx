import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Typography,
  List,
  ListItemButton,
  Divider,
  Avatar,
  IconButton,
  Stack,
  Tooltip,
} from "@mui/material";
import { useAuth } from "../context/auth";
import { usePendingApprovals } from "../context/pendingApprovals";
import BrandLogo from "./BrandLogo";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import MeetingRoomRoundedIcon from "@mui/icons-material/MeetingRoomRounded";
import WidgetsRoundedIcon from "@mui/icons-material/WidgetsRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PeopleRoundedIcon from "@mui/icons-material/PeopleRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import SellRoundedIcon from "@mui/icons-material/SellRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import CorporateFareRoundedIcon from "@mui/icons-material/CorporateFareRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import type { SvgIconComponent } from "@mui/icons-material";
import type { MouseEvent } from "react";

interface NavItem {
  label: string;
  path: string;
  Icon: SvgIconComponent;
  hint?: string;
  badge?: boolean;
}
const NAV_ITEMS: NavItem[] = [
  {
    label: "Calendario",
    path: "/calendario",
    Icon: CalendarMonthRoundedIcon,
  },
  {
    label: "Espacios",
    path: "/espacios",
    Icon: MeetingRoomRoundedIcon,
  },
  {
    label: "Recursos",
    path: "/recursos",
    Icon: WidgetsRoundedIcon,
  },
  {
    label: "Reservas",
    path: "/reservas",
    Icon: EventNoteRoundedIcon,
    hint: "Qué está ocupado y por quién. Las solicitudes rechazadas y vencidas se ven en Solicitudes.",
  },
  {
    label: "Solicitudes",
    path: "/solicitudes",
    Icon: CheckCircleRoundedIcon,
    hint: "Acá vive el trámite completo, incluidas las rechazadas y las vencidas.",
    badge: true,
  },
  {
    label: "Reportes",
    path: "/reportes",
    Icon: InsightsRoundedIcon,
    hint: "Cuánto se reservan tus espacios y recursos: ocupación, horarios pico y solicitudes.",
  },
  {
    label: "Usuarios",
    path: "/usuarios",
    Icon: PeopleRoundedIcon,
  },
  {
    label: "Tarifas",
    path: "/tarifas",
    Icon: SellRoundedIcon,
    hint: "Los precios por hora y por día de los espacios publicados en coworking.",
  },
  {
    label: "Ingresos",
    path: "/ingresos",
    Icon: PaymentsRoundedIcon,
    hint: "Lo que cobraste por las reservas coworking, la comisión de Optimeet y tu saldo.",
  },
  {
    label: "Clientes",
    path: "/clientes",
    Icon: StorefrontRoundedIcon,
    hint: "Quiénes pagaron una reserva coworking, cuánto y cuándo vuelven.",
  },
  {
    label: "Mi organización",
    path: "/mi-organizacion",
    Icon: BusinessRoundedIcon,
    hint: "Los datos de tu organización y la dirección que se muestra en la web pública.",
  },
  {
    label: "Mi plan",
    path: "/mi-plan",
    Icon: WorkspacePremiumRoundedIcon,
    hint: "Tu plan, lo que incluye y cuánto estás usando de cada límite.",
  },
];

const SUPER_ADMIN_ITEMS: NavItem[] = [
  {
    label: "Organizaciones",
    path: "/super-admin",
    Icon: CorporateFareRoundedIcon,
    hint: "Alta y configuración de las empresas que usan Optimeet.",
  },
];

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
        flex: 1,
        minHeight: 0,
        bgcolor: "background.paper",
        borderRight: "1px solid",
        borderColor: "divider",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* TODO: swap in the real SVG logo once it exists */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1,
          px: 2.5,
          pt: 3,
          pb: 2.5,
        }}
      >
        <BrandLogo size={40} withShadow />
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="h5">Optimeet</Typography>
          <Typography variant="metaText" sx={{ display: "block" }}>
            Panel de gestión
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mx: 2, mb: 1.5 }} />

      <List sx={{ px: 1.5, py: 0, flexGrow: 1, minHeight: 0, overflowY: "auto" }}>
        <Typography
          variant="sectionLabel"
          sx={{ display: "block", px: 1.5, pb: 1 }}
        >
          Menú
        </Typography>

        {navItems.map(({ label, path, Icon, hint, badge }) => (
          <ListItemButton
            key={label}
            variant="sidebar"
            selected={pathname === path}
            onClick={() => navigate(path)}
          >
            <Icon sx={{ mr: 1.5 }} />
            <Box component="span" sx={{ flexGrow: 1 }}>
              {label}
            </Box>
            {badge && pendingApprovals > 0 && (
              <Box
                aria-label={`${pendingApprovals} solicitud${pendingApprovals !== 1 ? "es" : ""} pendiente${pendingApprovals !== 1 ? "s" : ""}`}
                sx={{
                  minWidth: 18,
                  height: 18,
                  px: 0.5,
                  borderRadius: "9px",
                  bgcolor: "error.main",
                  color: "common.white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Typography variant="metaText" sx={{ color: "inherit", fontWeight: 700 }}>
                  {pendingApprovals > 99 ? "99+" : pendingApprovals}
                </Typography>
              </Box>
            )}
            {hint && (
              <Tooltip title={hint} placement="right" arrow enterDelay={300}>
                <HelpOutlineRoundedIcon
                  fontSize="small"
                  color="disabled"
                  aria-label={`Qué es ${label}`}
                  onClick={(e: MouseEvent) => e.stopPropagation()}
                  sx={{ ml: 1, flexShrink: 0 }}
                />
              </Tooltip>
            )}
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ px: 2, pb: 2.5 }}>
        <Divider sx={{ mb: 2 }} />
        <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
          <ListItemButton
            variant="sidebar"
            selected={pathname === "/perfil"}
            onClick={() => navigate("/perfil")}
            sx={{ py: 2, flexGrow: 1, minWidth: 0 }}
          >
            <Avatar
              sx={(theme) => ({
                width: 40,
                height: 40,
                mr: 1.5,
                background: theme.palette.brand.logoGradient,
                fontSize: "16px",
                fontWeight: 700,
                flexShrink: 0,
              })}
            >
              {userInitial}
            </Avatar>
            <Box component="span" sx={{ minWidth: 0 }}>
              <Typography
                variant="body1"
                component="span"
                noWrap
                sx={{ color: "text.primary", fontWeight: 600, display: "block" }}
              >
                {user?.fullName ?? "Usuario"}
              </Typography>
              <Typography variant="metaText" sx={{ display: "block" }}>
                Mi perfil
              </Typography>
            </Box>
          </ListItemButton>
          <Tooltip title="Cerrar sesión" placement="top" arrow>
            <IconButton aria-label="Cerrar sesión" onClick={handleLogout}>
              <LogoutRoundedIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>
    </Box>
  );
}
