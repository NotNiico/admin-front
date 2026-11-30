import { createTheme, alpha } from "@mui/material/styles";
import type { Theme, TypographyVariantsOptions } from "@mui/material/styles";
import type { BrandPalette } from "./augmentations";
import {
  clay,
  common,
  forest,
  gradients,
  navy,
  shadows,
  slate,
  status,
} from "./primitives";

const brand: BrandPalette = {
  gradient: gradients.brandVertical,
  logoGradient: gradients.logo,
  logoShadow: shadows.logo,
  logoAccent: forest[400],
};

function surfaces(isLight: boolean) {
  return isLight
    ? {
        bgDefault: common.white,
        bgPaper: common.white,
        textPrimary: slate[900],
        textSecondary: slate[600],
        textDisabled: slate[400],
        divider: slate[200],
        border: slate[300],
        tableHeadBg: slate[50],
        tableHeadText: slate[500],
        tableCellBorder: slate[100],
        rowHover: 0.05,
        brandMain: forest[800],
        brandLight: forest[500],
        brandDark: forest[900],
        brandOn: common.white,
        brandMuted: forest[700],
        success: status.successOnLight,
        warning: status.warningOnLight,
        error: status.errorOnLight,
        coworking: clay[700],
      }
    : {
        bgDefault: navy[900],
        bgPaper: navy[800],
        textPrimary: navy[50],
        textSecondary: navy[300],
        textDisabled: navy[500],
        divider: navy[700],
        border: navy[600],
        tableHeadBg: navy[900],
        tableHeadText: navy[300],
        tableCellBorder: navy[750],
        rowHover: 0.08,
        brandMain: forest[400],
        brandLight: forest[200],
        brandDark: forest[500],
        brandOn: forest[900],
        brandMuted: forest[500],
        success: status.successOnDark,
        warning: status.warningOnDark,
        error: status.errorOnDark,
        coworking: clay[500],
      };
}

const typography: TypographyVariantsOptions = {
  fontFamily:
    '"Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  h1: { fontSize: 32, lineHeight: "38px", fontWeight: 700, letterSpacing: -1 },
  h2: { fontSize: 24, lineHeight: "30px", fontWeight: 700 },
  h3: { fontSize: 20, lineHeight: "26px", fontWeight: 600 },
  h4: { fontSize: 18, lineHeight: "24px", fontWeight: 600 },
  h5: { fontSize: 16, lineHeight: "22px", fontWeight: 700 },
  h6: { fontSize: 14, lineHeight: "20px", fontWeight: 600 },
  subtitle1: { fontSize: 16, lineHeight: "24px", fontWeight: 400 },
  subtitle2: { fontSize: 14, lineHeight: "20px", fontWeight: 500 },
  body1: { fontSize: 14, lineHeight: "22px" },
  body2: { fontSize: 13, lineHeight: "21px" },
  caption: { fontSize: 12, lineHeight: "18px" },
  button: { fontSize: 13, fontWeight: 600, textTransform: "none" },
  overline: {
    fontSize: 11,
    lineHeight: "16px",
    fontWeight: 600,
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  pageTitle: { fontSize: 22, lineHeight: "28px", fontWeight: 700 },
  sectionLabel: {
    fontSize: 11,
    lineHeight: "15px",
    fontWeight: 700,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  metaText: { fontSize: 12, lineHeight: "18px" },
  fieldLabel: { fontSize: 12, lineHeight: "16px", fontWeight: 500 },
};

const VARIANT_MAPPING = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
  subtitle1: "h6",
  subtitle2: "h6",
  body1: "p",
  body2: "p",
  inherit: "p",
  pageTitle: "h1",
  sectionLabel: "h3",
  metaText: "span",
  fieldLabel: "span",
} as const;

const SOFT_COLORS = [
  "primary",
  "secondary",
  "success",
  "error",
  "warning",
  "info",
] as const;

const CHIP_COLORS = [...SOFT_COLORS, "coworking", "default"] as const;

const chipTone = (theme: Theme, color: (typeof CHIP_COLORS)[number]) =>
  color === "default" ? theme.palette.text.secondary : theme.palette[color].main;

const chipVariants = [
  ...CHIP_COLORS.map((color) => ({
    props: { variant: "status" as const, color },
    style: ({ theme }: { theme: Theme }) => ({
      backgroundColor: "transparent",
      color: chipTone(theme, color),
      border: `2px solid ${chipTone(theme, color)}`,
      textTransform: "uppercase",
      letterSpacing: 1,
    }),
  })),
  ...CHIP_COLORS.map((color) => ({
    props: { variant: "tag" as const, color },
    style: ({ theme }: { theme: Theme }) => ({
      backgroundColor: alpha(chipTone(theme, color), 0.14),
      color: chipTone(theme, color),
      border: "none",
    }),
  })),
];

const softButtonVariants = SOFT_COLORS.map((color) => ({
  props: { variant: "soft" as const, color },
  style: ({ theme }: { theme: Theme }) => ({
    backgroundColor: alpha(theme.palette[color].main, 0.12),
    color: theme.palette[color].main,
    border: `1px solid ${alpha(theme.palette[color].main, 0.22)}`,
    boxShadow: "none",
    "&:hover": {
      backgroundColor: alpha(theme.palette[color].main, 0.2),
      borderColor: alpha(theme.palette[color].main, 0.35),
      boxShadow: "none",
    },
    "&.Mui-disabled": {
      backgroundColor: alpha(theme.palette[color].main, 0.06),
      color: alpha(theme.palette[color].main, 0.4),
      borderColor: alpha(theme.palette[color].main, 0.12),
    },
  }),
}));

export function buildTheme(mode: "light" | "dark") {
  const isLight = mode === "light";
  const s = surfaces(isLight);

  return createTheme({
    palette: {
      mode,
      primary: {
        main: s.brandMain,
        light: s.brandLight,
        dark: s.brandDark,
        contrastText: s.brandOn,
      },
      secondary: {
        main: s.brandMuted,
        light: s.brandLight,
        dark: s.brandDark,
        contrastText: s.brandOn,
      },
      background: { default: s.bgDefault, paper: s.bgPaper },
      text: {
        primary: s.textPrimary,
        secondary: s.textSecondary,
        disabled: s.textDisabled,
      },
      divider: s.divider,
      error: { main: s.error },
      warning: { main: s.warning },
      success: { main: s.success },
      info: { main: s.brandMuted },
      coworking: { main: s.coworking, light: clay[500], dark: clay[700], contrastText: common.white },
      brand,
    },

    typography,

    shape: { borderRadius: 8 },
    spacing: 8,

    shadows: [
      "none",
      shadows.card,
      shadows.cardHover,
      shadows.elevated,
      shadows.modal,
      ...Array(20).fill("none"),
    ] as Theme["shadows"],

    components: {
      MuiTypography: {
        defaultProps: { variantMapping: VARIANT_MAPPING },
        variants: [
          {
            props: { variant: "sectionLabel" },
            style: ({ theme }) => ({ color: theme.palette.text.secondary }),
          },
          {
            props: { variant: "metaText" },
            style: ({ theme }) => ({ color: theme.palette.text.secondary }),
          },
        ],
      },

      MuiButton: {
        defaultProps: { size: "small" },
        styleOverrides: {
          root: {
            borderRadius: 6,
            padding: "7px 16px",
            fontWeight: 600,
            fontSize: 13,
            transition: "all 150ms ease",
          },
          contained: {
            boxShadow: shadows.button,
            "&:hover": { boxShadow: shadows.buttonHover },
          },
          outlined: {
            borderColor: s.border,
            "&:hover": {
              borderColor: s.brandMain,
              background: alpha(s.brandMain, 0.06),
            },
          },
        },
        variants: [
          {
            props: { variant: "brand" },
            style: {
              color: s.brandMain,
              backgroundColor: "transparent",
              border: `1px solid ${s.brandMain}`,
              "&:hover": {
                borderColor: s.brandMain,
                backgroundColor: alpha(s.brandMain, 0.08),
              },
              "&.Mui-disabled": {
                color: alpha(s.brandMain, 0.4),
                borderColor: alpha(s.brandMain, 0.25),
              },
            },
          },
          {
            props: { variant: "danger" },
            style: {
              color: s.error,
              backgroundColor: "transparent",
              border: `1px solid ${alpha(s.error, 0.45)}`,
              "&:hover": {
                borderColor: s.error,
                backgroundColor: alpha(s.error, 0.08),
              },
              "&.Mui-disabled": {
                color: alpha(s.error, 0.4),
                borderColor: alpha(s.error, 0.2),
              },
            },
          },
          ...softButtonVariants,
        ],
      },

      MuiIconButton: {
        variants: [
          {
            props: { variant: "soft" },
            style: ({ theme }) => ({
              color: theme.palette.text.secondary,
              backgroundColor: theme.palette.action.hover,
              borderRadius: 16,
              transition: "background-color 200ms ease",
              "&:hover": { backgroundColor: theme.palette.action.selected },
            }),
          },
          {
            props: { variant: "overlay" },
            style: ({ theme }) => ({
              backgroundColor: alpha(theme.palette.common.black, 0.6),
              color: theme.palette.common.white,
              "&:hover": {
                backgroundColor: alpha(theme.palette.error.main, 0.9),
              },
            }),
          },
        ],
      },

      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 7,
            fontWeight: 600,
            fontSize: 12,
            height: 22,
            "& .MuiChip-label": { paddingLeft: 8, paddingRight: 8 },
          },
        },
        variants: chipVariants,
      },

      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: `1px solid ${s.divider}`,
            boxShadow: "none",
          },
        },
        variants: [
          {
            props: { variant: "flat" },
            style: { border: "none", boxShadow: "none" },
          },
        ],
      },

      MuiTableHead: {
        styleOverrides: {
          root: {
            "& .MuiTableCell-head": {
              backgroundColor: s.tableHeadBg,
              color: s.tableHeadText,
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: 1,
              textTransform: "uppercase",
              borderBottom: `1px solid ${s.divider}`,
            },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: "background 150ms ease",
            "&:hover": { backgroundColor: alpha(s.brandMain, s.rowHover) },
          },
        },
      },
      MuiTableBody: {
        styleOverrides: {
          root: { "& tr:last-child td": { borderBottom: 0 } },
        },
      },
      MuiTableContainer: {
        styleOverrides: { root: { overflowX: "auto" } },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: `1px solid ${s.tableCellBorder}`,
            fontSize: 14,
            padding: "12px 14px",
          },
        },
      },

      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 7,
            fontSize: 13,
            "& .MuiOutlinedInput-notchedOutline": { borderColor: s.border },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: s.brandLight,
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: s.brandMain,
            },
          },
        },
      },

      MuiSelect: {
        styleOverrides: {
          select: { fontSize: 13, padding: "7px 14px" },
        },
      },

      MuiAppBar: {
        styleOverrides: { root: { backgroundImage: "none" } },
      },

      MuiLink: {
        defaultProps: { underline: "hover" },
        styleOverrides: { root: { fontSize: 14 } },
      },

      MuiDialog: {
        styleOverrides: { paper: { boxShadow: shadows.modal } },
      },
      MuiMenu: {
        styleOverrides: { paper: { boxShadow: shadows.elevated } },
      },
      MuiPopover: {
        styleOverrides: { paper: { boxShadow: shadows.elevated } },
      },

      MuiDialogTitle: {
        styleOverrides: { root: { fontSize: 15, fontWeight: 600 } },
      },

      MuiDialogActions: {
        styleOverrides: { root: { padding: "8px 24px 16px" } },
      },

      MuiAlert: {
        styleOverrides: { root: { borderRadius: 8, fontSize: 13 } },
      },

      MuiDivider: {
        styleOverrides: { root: { borderColor: s.divider } },
      },

      MuiTabs: {
        styleOverrides: {
          root: { minHeight: 44 },
          indicator: { height: 2, backgroundColor: s.brandMain },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: 44,
            minWidth: 0,
            padding: "10px 4px",
            marginRight: 24,
            fontSize: 14,
            fontWeight: 600,
            textTransform: "none",
            color: s.textSecondary,
            "& .MuiTab-icon": { fontSize: 18 },
            "&.Mui-selected": { color: s.textPrimary },
          },
        },
      },

      MuiToggleButtonGroup: {
        styleOverrides: {
          root: {
            padding: 3,
            gap: 2,
            borderRadius: 8,
            backgroundColor: isLight ? slate[100] : navy[900],
          },
          grouped: {
            border: "none",
            borderRadius: "6px !important",
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            padding: "5px 14px",
            fontSize: 13,
            fontWeight: 600,
            textTransform: "none",
            color: s.textSecondary,
            "&.Mui-selected": {
              color: s.textPrimary,
              backgroundColor: s.bgPaper,
              boxShadow: `0 0 0 1px ${s.divider}`,
              "&:hover": { backgroundColor: s.bgPaper },
            },
          },
        },
      },

      MuiListItemButton: {
        styleOverrides: { root: { borderRadius: 7, transition: "all 150ms ease" } },
        variants: [
          {
            props: { variant: "sidebar" },
            style: ({ theme }) => ({
              borderRadius: 12,
              marginBottom: 4,
              padding: "12px 20px",
              fontSize: 16,
              borderLeft: "2px solid transparent",
              color: theme.palette.text.secondary,
              "& .MuiSvgIcon-root": {
                fontSize: 18,
                color: theme.palette.text.disabled,
              },
              "&:hover": { backgroundColor: theme.palette.action.hover },
              "&.Mui-selected": {
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                borderLeftColor: theme.palette.primary.main,
                color: theme.palette.primary.main,
                fontWeight: 600,
                "& .MuiSvgIcon-root": { color: theme.palette.primary.main },
                "&:hover": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.14),
                },
              },
            }),
          },
        ],
      },
    },
  });
}
