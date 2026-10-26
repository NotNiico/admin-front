import { useEffect, useState } from "react";
import { useAuth } from "../context/auth";
import { getMyOrganization } from "../services/organizationEndpoints";

export const DEFAULT_TIME_ZONE = "America/Argentina/Buenos_Aires";

const cache = new Map<number, Promise<string>>();

export function useOrganizationTimeZone(): string {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [timeZone, setTimeZone] = useState(DEFAULT_TIME_ZONE);

  useEffect(() => {
    if (userId === null) return;
    let ignore = false;

    const pending = cache.get(userId) ?? getMyOrganization().then((org) => org.timeZoneId);
    cache.set(userId, pending);

    pending
      .then((value) => {
        if (!ignore) setTimeZone(value);
      })
      .catch(() => {
        cache.delete(userId);
      });

    return () => {
      ignore = true;
    };
  }, [userId]);

  return timeZone;
}
