import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import api from "../services/api";

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
  organizationId: number | null;
  isActive: boolean;
  mustChangePassword: boolean;
  invitationPending?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<{ mustChangePassword: boolean; role: string }>;
  loginFromTokens: (token: string, refreshToken: string) => Promise<{ mustChangePassword: boolean }>;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: () => boolean;
  isSuperAdmin: () => boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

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
  const [isLoading, setIsLoading] = useState(true);

  const clearAuth = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_refresh_token");
    localStorage.removeItem("auth_user");
    setUser(null);
  };

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    api
      .get<AuthUser>("/auth/me")
      .then(({ data }) => {
        setUser(data);
        localStorage.setItem("auth_user", JSON.stringify(data));
      })
      .catch(clearAuth)
      .finally(() => setIsLoading(false));

    const handleForceLogout = () => clearAuth();
    window.addEventListener("auth:logout", handleForceLogout);
    return () => window.removeEventListener("auth:logout", handleForceLogout);
  }, []);

  const loginFromTokens = async (token: string, refreshToken: string): Promise<{ mustChangePassword: boolean }> => {
    localStorage.setItem("auth_token", token);
    localStorage.setItem("auth_refresh_token", refreshToken);
    const { data: me } = await api.get<AuthUser>("/auth/me");
    localStorage.setItem("auth_user", JSON.stringify(me));
    setUser(me);
    return { mustChangePassword: me.mustChangePassword };
  };

  const refreshSession = async (): Promise<void> => {
    const storedRefreshToken = localStorage.getItem("auth_refresh_token");
    if (!storedRefreshToken) throw new Error("No refresh token available");
    const { data } = await api.post<{ token: string; refreshToken: string }>(
      "/auth/refresh",
      { refreshToken: storedRefreshToken }
    );
    await loginFromTokens(data.token, data.refreshToken);
  };

  const login = async (email: string, password: string): Promise<{ mustChangePassword: boolean; role: string }> => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("auth_token", data.token);
    localStorage.setItem("auth_refresh_token", data.refreshToken);
    const { data: me } = await api.get<AuthUser>("/auth/me");
    localStorage.setItem("auth_user", JSON.stringify(me));
    setUser(me);
    return { mustChangePassword: me.mustChangePassword, role: me.role };
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("auth_refresh_token");
    if (refreshToken) {
      try {
        await api.post("/auth/logout", { refreshToken });
      } catch {
        // clear locally regardless
      }
    }
    clearAuth();
  };

  const isAdmin = () => user?.role === "Administrador";
  const isSuperAdmin = () => user?.role === "SuperAdmin";

  return (
    <AuthContext.Provider value={{ user, login, loginFromTokens, refreshSession, logout, isAdmin, isSuperAdmin, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
