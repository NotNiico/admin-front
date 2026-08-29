import { useCallback, useMemo, useState } from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import type { ReactNode } from "react";
import { buildTheme } from "./index";
import { ThemeModeContext } from "./themeMode";

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<"light" | "dark">("light");

  const theme = useMemo(() => buildTheme(mode), [mode]);
  const toggle = useCallback(
    () => setMode((m) => (m === "light" ? "dark" : "light")),
    [],
  );

  const value = useMemo(() => ({ mode, toggle }), [mode, toggle]);

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
