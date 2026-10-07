import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  parseIsoDay,
  toIsoDay,
  today,
  type CalendarScope,
  type CalendarView,
} from "../utils/calendar";

const VIEW_VALUES: CalendarView[] = ["dia", "semana", "mes"];
const SCOPE_VALUES: CalendarScope[] = ["todas", "espacios", "recursos"];

const DEFAULT_VIEW: CalendarView = "semana";
const DEFAULT_SCOPE: CalendarScope = "todas";

export function useCalendarState() {
  const [params, setParams] = useSearchParams();

  const rawView = params.get("vista") as CalendarView | null;
  const view = rawView && VIEW_VALUES.includes(rawView) ? rawView : DEFAULT_VIEW;

  const rawScope = params.get("tipo") as CalendarScope | null;
  const scope = rawScope && SCOPE_VALUES.includes(rawScope) ? rawScope : DEFAULT_SCOPE;

  const rawDate = params.get("fecha");
  const anchor = useMemo(() => parseIsoDay(rawDate) ?? today(), [rawDate]);

  const patch = (changes: { vista?: CalendarView; tipo?: CalendarScope; fecha?: string }) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const defaults: Record<string, string> = {
          vista: DEFAULT_VIEW,
          tipo: DEFAULT_SCOPE,
          fecha: toIsoDay(today()),
        };
        for (const [key, value] of Object.entries(changes)) {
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
    setView: (vista: CalendarView) => patch({ vista }),
    setScope: (tipo: CalendarScope) => patch({ tipo }),
    setDate: (fecha: string) => patch({ fecha }),
    openDay: (fecha: string) => patch({ vista: "dia", fecha }),
  };
}
