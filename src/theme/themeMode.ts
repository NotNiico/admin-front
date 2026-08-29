import { createContext, useContext } from "react";

export interface ThemeCtx {
  mode: "light" | "dark";
  toggle: () => void;
}

export const ThemeModeContext = createContext<ThemeCtx>({
  mode: "light",
  toggle: () => {},
});

export function useThemeMode() {
  return useContext(ThemeModeContext);
}
