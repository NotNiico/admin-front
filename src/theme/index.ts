import { createTheme, alpha } from "@mui/material/styles";
import type { Theme, TypographyVariantsOptions } from "@mui/material/styles";
import type { BrandPalette } from "./augmentations";
import {
  amber,
  blue,
  common,
  gradients,
  green,
  indigo,
  navy,
  red,
  shadows,
  slate,
  teal,
  violet,
} from "./primitives";

/**
 * @deprecated Use `theme.palette`. 
 */
export const BRAND = {
  primary: teal[500],
  primaryDark: blue[400],
  secondary: blue[600],
  accent: indigo[500],
  cta: violet[500],
};

const brand: BrandPalette = {
  institutional: blue[600],
  accent: indigo[500],
  gradient: gradients.brandVertical,
  gradientHover: gradients.brandVerticalHover,
  gradientHorizontal: gradients.brandHorizontal,
  logoGradient: gradients.logo,
  logoShadow: shadows.logo,
};

function surfaces(isLight: boolean) {
  return isLight
    ? {
        bgDefault: slate[150],
        bgPaper: common.white,
        textPrimary: slate[900],
        textSecondary: slate[600],
        textDisabled: slate[400],
        divider: slate[200],
        border: slate[300],
        tableHeadBg: slate[50],
        tableHeadText: slate[500],
        tableCellBorder: slate[100],
        rowHover: 0.04,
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
        rowHover: 0.07,
      };
}

const typography: TypographyVariantsOptions = {
  fontFamily:
    '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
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

const softChipVariants = [
  ...SOFT_COLORS.map((color) => ({
    props: { variant: "soft" as const, color },
    style: ({ theme }: { theme: Theme }) => ({
      backgroundColor: alpha(theme.palette[color].main, 0.12),
      color: theme.palette[color].main,
      border: `1px solid ${alpha(theme.palette[color].main, 0.2)}`,
    }),
  })),
  {
    props: { variant: "soft" as const, color: "default" as const },
    style: ({ theme }: { theme: Theme }) => ({
      backgroundColor: alpha(theme.palette.text.secondary, 0.1),
      color: theme.palette.text.secondary,
      border: `1px solid ${alpha(theme.palette.text.secondary, 0.2)}`,
    }),
  },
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
        main: violet[500],
        light: violet[400],
        dark: violet[600],
        contrastText: common.white,
      },
      secondary: {
        main: teal[500],
        light: teal[300],
        dark: teal[700],
        contrastText: common.white,
      },
      background: { default: s.bgDefault, paper: s.bgPaper },
      text: {
        primary: s.textPrimary,
        secondary: s.textSecondary,
        disabled: s.textDisabled,
      },
      divider: s.divider,
      error: { main: red[500] },
      warning: { main: amber[500] },
      success: { main: green[500] },
      info: { main: blue[400] },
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
            "&:hover": { transform: "translateY(-1px)" },
            "&:active": { transform: "translateY(0)" },
          },
          contained: {
            boxShadow: shadows.button,
            "&:hover": { boxShadow: shadows.buttonHover },
          },
          outlined: {
            borderColor: s.border,
            "&:hover": {
              borderColor: violet[500],
              background: alpha(violet[500], 0.04),
            },
          },
        },
        variants: [
          {
            props: { variant: "danger" },
            style: {
              color: red[500],
              backgroundColor: "transparent",
              border: `1px solid ${alpha(red[500], 0.5)}`,
              "&:hover": {
                borderColor: red[500],
                backgroundColor: alpha(red[500], 0.08),
              },
              "&.Mui-disabled": {
                color: alpha(red[500], 0.4),
                borderColor: alpha(red[500], 0.2),
              },
            },
          },
          {
            props: { variant: "gradient" },
            style: {
              background: gradients.brandVertical,
              color: common.white,
              border: "none",
              boxShadow: shadows.button,
              "&:hover": {
                background: gradients.brandVerticalHover,
                boxShadow: shadows.buttonHover,
              },
              "&.Mui-disabled": {
                background: alpha(indigo[700], 0.4),
                color: alpha(common.white, 0.6),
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
            borderRadius: 5,
            fontWeight: 600,
            fontSize: 12,
            height: 22,
            "& .MuiChip-label": { paddingLeft: 8, paddingRight: 8 },
          },
        },
        variants: softChipVariants,
      },

      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: `1px solid ${s.divider}`,
            boxShadow: shadows.card,
            transition: "box-shadow 200ms ease, transform 200ms ease",
          },
          elevation1: {
            "&:hover": { boxShadow: shadows.cardHover },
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
              fontSize: 12,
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
            "&:hover": { backgroundColor: alpha(teal[500], s.rowHover) },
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
            fontSize: 13,
            padding: "10px 14px",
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
              borderColor: teal[500],
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: violet[500],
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
        variants: [
          {
            props: { variant: "onDark" },
            style: { borderColor: alpha(common.white, 0.1) },
          },
        ],
      },

      MuiListItemButton: {
        styleOverrides: { root: { borderRadius: 7, transition: "all 150ms ease" } },
        variants: [
          {
            props: { variant: "sidebar" },
            style: {
              borderRadius: 12,
              marginBottom: 4,
              padding: "12px 24px",
              fontSize: 16,
              borderLeft: "2px solid transparent",
              color: alpha(common.white, 0.58),
              "& .MuiSvgIcon-root": {
                fontSize: 18,
                color: alpha(common.white, 0.45),
              },
              "&:hover": { backgroundColor: alpha(common.white, 0.06) },
              "&.Mui-selected": {
                backgroundColor: alpha(common.white, 0.12),
                borderLeftColor: violet[500],
                color: common.white,
                fontWeight: 600,
                "& .MuiSvgIcon-root": { color: blue[200] },
                "&:hover": { backgroundColor: alpha(common.white, 0.12) },
              },
            },
          },
        ],
      },
    },
  });
}
