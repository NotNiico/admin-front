export const common = {
  white: "#FFFFFF",
  black: "#000000",
} as const;

export const forest = {
  100: "#D7FFF1",
  200: "#AAFCB8",
  400: "#8CD790",
  500: "#77AF9C",
  700: "#4A7566",
  800: "#285943",
  900: "#1B3E2E",
} as const;

/** Light mode neutrals. */
export const slate = {
  50: "#F8FAFC",
  100: "#F1F5F9",
  200: "#E2E8F0",
  300: "#CBD5E1",
  400: "#94A3B8",
  500: "#64748B",
  600: "#475569",
  900: "#0F172A",
} as const;

/** Dark mode neutrals. */
export const navy = {
  50: "#E2EAF4",
  300: "#8BA7C0",
  500: "#4A6580",
  600: "#2A4560",
  700: "#1E3347",
  750: "#1A2F42",
  800: "#122032",
  900: "#0D1B2A",
} as const;

/** Status colors. */
export const status = {
  successOnLight: "#15803D",
  successOnDark: "#4ADE80",
  warningOnLight: "#B45309",
  warningOnDark: "#FBBF24",
  errorOnLight: "#C53030",
  errorOnDark: "#F87171",
} as const;

/** Brand gradients (sidebar, logo, the board's now-line). */
export const gradients = {
  brandVertical: `linear-gradient(180deg, ${forest[800]} 0%, ${forest[900]} 100%)`,
  brandVerticalHover: `linear-gradient(180deg, ${forest[900]} 0%, ${forest[900]} 100%)`,
  /** Dark enough along its whole length to carry the white brand mark. */
  logo: `linear-gradient(135deg, ${forest[700]} 0%, ${forest[900]} 100%)`,
} as const;

export const shadows = {
  card: "0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)",
  cardHover: "0 4px 6px rgba(15,23,42,0.07), 0 2px 4px rgba(15,23,42,0.05)",
  elevated: "0 10px 15px rgba(15,23,42,0.08), 0 4px 6px rgba(15,23,42,0.05)",
  modal: "0 20px 25px rgba(15,23,42,0.1), 0 10px 10px rgba(15,23,42,0.04)",
  button: "0 1px 3px rgba(15,23,42,0.15)",
  buttonHover: "0 4px 12px rgba(40,89,67,0.35)",
  logo: "0 4px 12px rgba(40,89,67,0.5)",
} as const;
