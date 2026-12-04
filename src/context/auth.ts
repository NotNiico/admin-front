import { createContext, useContext } from "react";
import type { SubscriptionStatusDto } from "../services/subscriptionEndpoints";

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  pendingEmail?: string | null;
  role: string;
  organizationId: number | null;
  organizationCoworkingEnabled: boolean;
  organizationReportsEnabled?: boolean;
  subscription?: SubscriptionStatusDto | null;
  isActive: boolean;
  mustChangePassword: boolean;
  invitationPending?: boolean;
}

export const PANEL_ROLES = ["Administrador", "SuperAdmin"];

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Credenciales inválidas.");
    this.name = "InvalidCredentialsError";
  }
}

export interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<{ mustChangePassword: boolean; role: string }>;
  loginFromTokens: (token: string, refreshToken: string) => Promise<{ mustChangePassword: boolean }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAdmin: () => boolean;
  isSuperAdmin: () => boolean;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
