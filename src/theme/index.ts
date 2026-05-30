import { createTheme, alpha } from "@mui/material/styles";

export const BRAND = {
  primary: "#359492", // links, elementos interactivos
  primaryDark: "#357D99", // sidebar accent
  secondary: "#35629E", // sidebar fondo
  accent: "#3643A3", // elementos secundarios
  cta: "#4A36A8", // botones primarios / CTA
};

export function buildTheme(mode: "light" | "dark") {
  const isLight = mode === "light";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: BRAND.cta,
        light: "#6B5BCC",
        dark: "#372989",
        contrastText: "#fff",
      },
      secondary: {
        main: BRAND.primary,
        light: "#5BB8B6",
        dark: "#25706E",
        contrastText: "#fff",
      },
      background: {
        default: isLight ? "#F0F4F8" : "#0D1B2A",
        paper: isLight ? "#FFFFFF" : "#122032",
      },
      text: {
        primary: isLight ? "#0F172A" : "#E2EAF4",
        secondary: isLight ? "#475569" : "#8BA7C0",
        disabled: isLight ? "#94A3B8" : "#4A6580",
      },
      divider: isLight ? "#E2E8F0" : "#1E3347",
      error: { main: "#E53E3E" },
      warning: { main: "#D97706" },
      success: { main: "#16A34A" },
      info: { main: BRAND.primaryDark },
    },

    typography: {
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      h1: {
        fontSize: "2rem",
        fontWeight: 700,
        lineHeight: 1.2,
        letterSpacing: "-0.02em",
      },
      h2: {
        fontSize: "1.5rem",
        fontWeight: 700,
        lineHeight: 1.25,
        letterSpacing: "-0.01em",
      },
      h3: { fontSize: "1.25rem", fontWeight: 600, lineHeight: 1.3 },
      h4: { fontSize: "1.125rem", fontWeight: 600, lineHeight: 1.35 },
      h5: { fontSize: "1rem", fontWeight: 600, lineHeight: 1.4 },
      h6: { fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.4 },
      body1: { fontSize: "0.875rem", lineHeight: 1.6 },
      body2: { fontSize: "0.8125rem", lineHeight: 1.6 },
      caption: {
        fontSize: "0.75rem",
        lineHeight: 1.5,
        letterSpacing: "0.01em",
      },
      button: {
        fontSize: "0.8125rem",
        fontWeight: 600,
        textTransform: "none",
        letterSpacing: "0.01em",
      },
      overline: {
        fontSize: "0.6875rem",
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
      },
    },

    shape: { borderRadius: 8 },
    spacing: 8,

    // repensar: quizas no se usen las cards, hay que repensar el summary del dashboard
    shadows: [
      "none",
      "0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)", // 1 - card default
      "0 4px 6px rgba(15,23,42,0.07), 0 2px 4px rgba(15,23,42,0.05)", // 2 - card hover
      "0 10px 15px rgba(15,23,42,0.08), 0 4px 6px rgba(15,23,42,0.05)", // 3 - elevated
      "0 20px 25px rgba(15,23,42,0.1), 0 10px 10px rgba(15,23,42,0.04)", // 4 - modal
      ...Array(20).fill("none"),
    ] as import("@mui/material/styles").Theme["shadows"],

    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            padding: "7px 16px",
            fontWeight: 600,
            fontSize: "0.8125rem",
            transition: "all 150ms ease",
            "&:hover": { transform: "translateY(-1px)" },
            "&:active": { transform: "translateY(0)" },
          },
          contained: {
            boxShadow: "0 1px 3px rgba(15,23,42,0.15)",
            "&:hover": { boxShadow: "0 4px 12px rgba(74,54,168,0.35)" },
          },
          outlined: {
            borderColor: isLight ? "#CBD5E1" : "#2A4560",
            "&:hover": {
              borderColor: BRAND.cta,
              background: alpha(BRAND.cta, 0.04),
            },
          },
        },
      },

      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 5,
            fontWeight: 500,
            fontSize: "0.75rem",
            height: 22,
          },
        },
      },

      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: `1px solid ${isLight ? "#E2E8F0" : "#1E3347"}`,
            boxShadow:
              "0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)",
            transition: "box-shadow 200ms ease, transform 200ms ease",
          },
          elevation1: {
            "&:hover": {
              boxShadow:
                "0 4px 6px rgba(15,23,42,0.07), 0 2px 4px rgba(15,23,42,0.05)",
            },
          },
        },
      },

      MuiTableHead: {
        styleOverrides: {
          root: {
            "& .MuiTableCell-head": {
              backgroundColor: isLight ? "#F8FAFC" : "#0D1B2A",
              color: isLight ? "#64748B" : "#8BA7C0",
              fontWeight: 600,
              fontSize: "0.75rem",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              borderBottom: `1px solid ${isLight ? "#E2E8F0" : "#1E3347"}`,
            },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: "background 150ms ease",
            "&:hover": {
              backgroundColor: isLight
                ? alpha(BRAND.primary, 0.04)
                : alpha(BRAND.primary, 0.07),
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: `1px solid ${isLight ? "#F1F5F9" : "#1A2F42"}`,
            fontSize: "0.8125rem",
            padding: "10px 14px",
          },
        },
      },

      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 7,
            fontSize: "0.8125rem",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: isLight ? "#CBD5E1" : "#2A4560",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: BRAND.primary,
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: BRAND.cta,
            },
          },
        },
      },

      MuiSelect: {
        styleOverrides: {
          select: { fontSize: "0.8125rem", padding: "7px 14px" },
        },
      },

      MuiAppBar: {
        styleOverrides: {
          root: { backgroundImage: "none" },
        },
      },

      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 8, fontSize: "0.8125rem" },
        },
      },

      MuiDivider: {
        styleOverrides: {
          root: { borderColor: isLight ? "#E2E8F0" : "#1E3347" },
        },
      },

      MuiListItemButton: {
        styleOverrides: {
          root: { borderRadius: 7, transition: "all 150ms ease" },
        },
      },
    },
  });
}
