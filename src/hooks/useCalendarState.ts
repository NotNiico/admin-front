import { useMemo } from "react";
import { useMediaQuery } from "@mui/material";
import type { Theme } from "@mui/material/styles";
import { useSearchParams } from "react-router-dom";
import {
  parseIsoDay,
  toIsoDay,
  today,
  type CalendarScope,
  type CalendarStatusFilter,
  type CalendarView,
} from "../utils/calendar";

const VIEW_VALUES: CalendarView[] = ["dia", "semana", "mes"];
const SCOPE_VALUES: CalendarScope[] = ["todas", "espacios", "recursos"];
const STATUS_VALUES: CalendarStatusFilter[] = ["todas", "confirmadas", "pendientes"];

const DEFAULT_SCOPE: CalendarScope = "todas";
const DEFAULT_STATUS: CalendarStatusFilter = "todas";

type StateParam = "vista" | "tipo" | "fecha" | "buscar" | "estado" | "recurso";

export function useCalendarState() {
  const [params, setParams] = useSearchParams();
  const narrow = useMediaQuery((theme: Theme) => theme.breakpoints.down("md"));
  const defaultView: CalendarView = narrow ? "dia" : "semana";

  const rawView = params.get("vista") as CalendarView | null;
  const view = rawView && VIEW_VALUES.includes(rawView) ? rawView : defaultView;

  const rawScope = params.get("tipo") as CalendarScope | null;
  const scope = rawScope && SCOPE_VALUES.includes(rawScope) ? rawScope : DEFAULT_SCOPE;

  const rawDate = params.get("fecha");
  const anchor = useMemo(() => parseIsoDay(rawDate) ?? today(), [rawDate]);

  const search = params.get("buscar") ?? "";

  const rawStatus = params.get("estado") as CalendarStatusFilter | null;
  const status = rawStatus && STATUS_VALUES.includes(rawStatus) ? rawStatus : DEFAULT_STATUS;

  const target = params.get("recurso") ?? "";

  const patch = (changes: Partial<Record<StateParam, string>>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const defaults: Record<StateParam, string> = {
          vista: defaultView,
          tipo: DEFAULT_SCOPE,
          fecha: toIsoDay(today()),
          buscar: "",
          estado: DEFAULT_STATUS,
          recurso: "",
        };
        for (const [key, value] of Object.entries(changes) as [StateParam, string | undefined][]) {
          if (value === undefined) continue;
          if (value === defaults[key]) next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );

  return {
    view,
    scope,
    anchor,
    search,
    status,
    target,
    setView: (vista: CalendarView) => patch({ vista }),
    setScope: (tipo: CalendarScope) => patch({ tipo, recurso: "" }),
    setDate: (fecha: string) => patch({ fecha }),
    openDay: (fecha: string) => patch({ vista: "dia", fecha }),
    setSearch: (buscar: string) => patch({ buscar }),
    setStatus: (estado: CalendarStatusFilter) => patch({ estado }),
    setTarget: (recurso: string) => patch({ recurso }),
    clearFilters: () => patch({ buscar: "", estado: DEFAULT_STATUS, recurso: "" }),
  };
}
