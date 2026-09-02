export const common = {
  white: "#FFFFFF",
  black: "#000000",
} as const;

/** Brand CTA / primary. */
export const violet = {
  400: "#6B5BCC",
  500: "#4A36A8",
  600: "#372989",
} as const;

/** Brand secondary: links and interactive elements. */
export const teal = {
  300: "#5BB8B6",
  500: "#359492",
  700: "#25706E",
} as const;

export const blue = {
  200: "#A5C8FF",
  400: "#357D99",
  600: "#35629E",
} as const;

export const indigo = {
  500: "#3643A3",
  700: "#2C3699",
  800: "#23308A",
} as const;

/** Light mode neutrals. */
export const slate = {
  50: "#F8FAFC",
  100: "#F1F5F9",
  150: "#F0F4F8",
  200: "#E2E8F0",
  300: "#CBD5E1",
  400: "#94A3B8",
  500: "#64748B",
  600: "#475569",
  900: "#0F172A",
} as const;

/** Dark mode neutrals */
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
export const green = { 500: "#16A34A" } as const;
export const amber = {
  50: "#FFFBEB",
  400: "#F59E0B",
  500: "#D97706",
  700: "#B45309",
  800: "#92400E",
} as const;
export const red = { 400: "#EF4444", 500: "#E53E3E" } as const;

/** Brand gradients (sidebar, CTA, logo). */
export const gradients = {
  brandVertical: `linear-gradient(180deg, ${blue[600]} 0%, ${indigo[700]} 100%)`,
  brandVerticalHover: `linear-gradient(180deg, ${indigo[700]} 0%, ${indigo[800]} 100%)`,
  brandHorizontal: `linear-gradient(90deg, ${blue[600]} 0%, ${indigo[700]} 100%)`,
  logo: `linear-gradient(135deg, ${violet[500]} 0%, ${teal[500]} 100%)`,
} as const;

export const shadows = {
  card: "0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)",
  cardHover: "0 4px 6px rgba(15,23,42,0.07), 0 2px 4px rgba(15,23,42,0.05)",
  elevated: "0 10px 15px rgba(15,23,42,0.08), 0 4px 6px rgba(15,23,42,0.05)",
  modal: "0 20px 25px rgba(15,23,42,0.1), 0 10px 10px rgba(15,23,42,0.04)",
  button: "0 1px 3px rgba(15,23,42,0.15)",
  buttonHover: "0 4px 12px rgba(74,54,168,0.35)",
  logo: "0 4px 12px rgba(74,54,168,0.5)",
} as const;
