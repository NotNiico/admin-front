import { useEffect } from "react";
import { useAuth } from "../context/auth";

export function useFreshUser() {
  const auth = useAuth();
  const { refreshUser } = auth;

  useEffect(() => {
    refreshUser().catch(() => undefined);
  }, [refreshUser]);

  return auth;
}
