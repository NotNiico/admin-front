import type { CSSProperties } from "react";

/**
 * Brand colors that MUI's standard palette cannot express.
 */
export interface BrandPalette {
  /** Institutional blue: sidebar background, Administrador role badge. */
  institutional: string;
  /** Muted brand tone, for accents that should not compete with primary. */
  accent: string;
  /** Vertical brand gradient (CTA, sidebar). */
  gradient: string;
  /** Hover state of the brand gradient. */
  gradientHover: string;
  /** Diagonal gradient of the logo and brand avatars. */
  logoGradient: string;
  /** Shadow cast by the logo tile. */
  logoShadow: string;
}

declare module "@mui/material/styles" {
  interface Palette {
    brand: BrandPalette;
  }
  interface PaletteOptions {
    brand?: BrandPalette;
  }

  interface TypographyVariants {
    /** 22/700 - brand title of the auth screens. */
    pageTitle: CSSProperties;
    /** 11/700 uppercase - section heading (detail drawer). */
    sectionLabel: CSSProperties;
    /** 12 secondary - supporting text, counters, timestamps. */
    metaText: CSSProperties;
    /** 12/500 - form field label. */
    fieldLabel: CSSProperties;
  }
  interface TypographyVariantsOptions {
    pageTitle?: CSSProperties;
    sectionLabel?: CSSProperties;
    metaText?: CSSProperties;
    fieldLabel?: CSSProperties;
  }
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    pageTitle: true;
    sectionLabel: true;
    metaText: true;
    fieldLabel: true;
  }
}

declare module "@mui/material/Button" {
  interface ButtonPropsVariantOverrides {
    /** Destructive actions: delete, reject, deactivate. */
    danger: true;
    /** Soft alpha background over the semantic color (approve, activate). */
    soft: true;
  }
}

declare module "@mui/material/Chip" {
  interface ChipPropsVariantOverrides {
    /** A state, read as a dot plus a word in one color, over no fill. */
    status: true;
    /** A category the row belongs to: filled, borderless. */
    tag: true;
  }
}

declare module "@mui/material/Paper" {
  interface PaperPropsVariantOverrides {
    /** Surface with no border and no shadow . */
    flat: true;
  }
}

declare module "@mui/material/IconButton" {
  interface IconButtonOwnProps {
    /** `soft`: `action.hover` background and large radius (drawer close, theme toggle). */
    variant?: "soft" | "overlay";
  }
}

declare module "@mui/material/ListItemButton" {
  interface ListItemButtonOwnProps {
    variant?: "sidebar";
  }
}
