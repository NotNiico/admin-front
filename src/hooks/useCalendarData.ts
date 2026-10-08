import { useCallback, useEffect, useState } from "react";
import { getCalendar, type CalendarDto } from "../services/dashboardEndpoints";

export function useCalendarData(from: string, to: string, type?: "Space" | "Resource") {
  const [data, setData] = useState<CalendarDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError(false);
      try {
        const calendar = await getCalendar(from, to, type);
        if (!ignore) setData(calendar);
      } catch {
        if (!ignore) setError(true);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [from, to, type, reloadKey]);

  return { data, loading, error, reload };
}
