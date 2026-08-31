import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { getApprovals } from "../services/approvalEndpoints";
import { useAuth } from "./auth";
import { PendingApprovalsContext } from "./pendingApprovals";

/**
 * Mantiene el contador de aprobaciones pendientes para el badge del sidebar.
 */
export function PendingApprovalsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  const isAdmin = user?.role === "Administrador";
  const userId = user?.id;

  useEffect(() => {
    if (!isAdmin) return;

    let ignore = false;

    const load = async () => {
      try {
        const data = await getApprovals({ status: "Pending", page: 1, pageSize: 1 });
        if (!ignore) setCount(data.totalCount);
      } catch {
        // Silencioso a propósito para q el badge no rompa la navegación.
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [isAdmin, userId, reloadKey]);

  const value = useMemo(
    () => ({ count: isAdmin ? count : 0, refresh }),
    [isAdmin, count, refresh],
  );

  return (
    <PendingApprovalsContext.Provider value={value}>
      {children}
    </PendingApprovalsContext.Provider>
  );
}
