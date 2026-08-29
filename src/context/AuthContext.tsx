import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import api from "../services/api";
import { AuthContext, type AuthUser } from "./auth";

function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem("auth_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(getStoredUser);
  // Si no hay token guardado no hay nada que rehidratar: arrancamos sin cargar.
  const [isLoading, setIsLoading] = useState(
    () => localStorage.getItem("auth_token") !== null,
  );

  const clearAuth = useCallback(() => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_refresh_token");
    localStorage.removeItem("auth_user");
    setUser(null);
  }, []);

  // Rehidratación de la sesión al abrir la app.
  useEffect(() => {
    if (localStorage.getItem("auth_token") === null) return;

    let ignore = false;

    const hydrate = async () => {
      try {
        const { data } = await api.get<AuthUser>("/auth/me");
        if (ignore) return;
        setUser(data);
        localStorage.setItem("auth_user", JSON.stringify(data));
      } catch {
        if (!ignore) clearAuth();
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    hydrate();
    return () => {
      ignore = true;
    };
  }, [clearAuth]);

  // Logout forzado desde el interceptor de axios ante un refresh fallido.
  useEffect(() => {
    const handleForceLogout = () => clearAuth();
    window.addEventListener("auth:logout", handleForceLogout);
    return () => window.removeEventListener("auth:logout", handleForceLogout);
  }, [clearAuth]);

  const loginFromTokens = useCallback(
    async (token: string, refreshToken: string): Promise<{ mustChangePassword: boolean }> => {
      localStorage.setItem("auth_token", token);
      localStorage.setItem("auth_refresh_token", refreshToken);
      const { data: me } = await api.get<AuthUser>("/auth/me");
      localStorage.setItem("auth_user", JSON.stringify(me));
      setUser(me);
      return { mustChangePassword: me.mustChangePassword };
    },
    [],
  );

  const refreshSession = useCallback(async (): Promise<void> => {
    const storedRefreshToken = localStorage.getItem("auth_refresh_token");
    if (!storedRefreshToken) throw new Error("No refresh token available");
    const { data } = await api.post<{ token: string; refreshToken: string }>(
      "/auth/refresh",
      { refreshToken: storedRefreshToken },
    );
    await loginFromTokens(data.token, data.refreshToken);
  }, [loginFromTokens]);

  const login = useCallback(
    async (email: string, password: string): Promise<{ mustChangePassword: boolean; role: string }> => {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("auth_token", data.token);
      localStorage.setItem("auth_refresh_token", data.refreshToken);
      const { data: me } = await api.get<AuthUser>("/auth/me");
      localStorage.setItem("auth_user", JSON.stringify(me));
      setUser(me);
      return { mustChangePassword: me.mustChangePassword, role: me.role };
    },
    [],
  );

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem("auth_refresh_token");
    if (refreshToken) {
      try {
        await api.post("/auth/logout", { refreshToken });
      } catch {
        // clear locally regardless
      }
    }
    clearAuth();
  }, [clearAuth]);

  const isAdmin = useCallback(() => user?.role === "Administrador", [user]);
  const isSuperAdmin = useCallback(() => user?.role === "SuperAdmin", [user]);

  const value = useMemo(
    () => ({
      user,
      login,
      loginFromTokens,
      refreshSession,
      logout,
      isAdmin,
      isSuperAdmin,
      isLoading,
    }),
    [user, login, loginFromTokens, refreshSession, logout, isAdmin, isSuperAdmin, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
