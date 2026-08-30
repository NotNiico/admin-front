import { createContext, useContext } from "react";

export interface PendingApprovalsCtx {
  /** Cantidad de solicitudes pendientes de la organización (0 si no aplica). */
  count: number;
  /** Vuelve a consultar el contador (usar tras aprobar/rechazar). */
  refresh: () => void;
}

export const PendingApprovalsContext = createContext<PendingApprovalsCtx>({
  count: 0,
  refresh: () => {},
});

export function usePendingApprovals() {
  return useContext(PendingApprovalsContext);
}
