import { createContext, useContext, useMemo, useState } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import type { ReactNode } from "react";
import { buildTheme } from "./index";

interface ThemeCtx {
  mode: "light" | "dark";
  toggle: () => void;
}

const Ctx = createContext<ThemeCtx>({ mode: "light", toggle: () => {} });

export function useThemeMode() {
  return useContext(Ctx);
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<"light" | "dark">("light");

  const theme = useMemo(() => buildTheme(mode), [mode]);
  const toggle = () => setMode((m) => (m === "light" ? "dark" : "light"));

  return (
    <Ctx.Provider value={{ mode, toggle }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </Ctx.Provider>
  );
}
