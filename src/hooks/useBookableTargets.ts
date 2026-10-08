import { useEffect, useMemo, useState } from "react";
import { getResources, type ResourceDto } from "../services/resourceEndpoints";
import { getSpaces, type SpaceDto } from "../services/spaceEndpoints";
import type { CalendarScope } from "../utils/calendar";
import type { BookableTarget } from "../utils/calendarLayout";

export function useBookableTargets(scope: CalendarScope) {
  const [spaces, setSpaces] = useState<SpaceDto[]>([]);
  const [resources, setResources] = useState<ResourceDto[]>([]);

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      try {
        const [spaceList, resourceList] = await Promise.all([getSpaces(), getResources()]);
        if (ignore) return;
        setSpaces(spaceList);
        setResources(resourceList);
      } catch {
        if (!ignore) {
          setSpaces([]);
          setResources([]);
        }
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, []);

  return useMemo<BookableTarget[]>(() => {
    const targets: BookableTarget[] = [];
    if (scope !== "recursos") {
      for (const space of spaces) {
        if (space.isActive)
          targets.push({
            id: space.id,
            name: space.name,
            type: "Space",
            allDay: false,
            businessHours: space.businessHours,
          });
      }
    }
    if (scope !== "espacios") {
      for (const resource of resources) {
        if (resource.isActive)
          targets.push({
            id: resource.id,
            name: resource.name,
            type: "Resource",
            allDay: resource.bookingMode === "Daily",
            businessHours: resource.businessHours,
          });
      }
    }
    return targets;
  }, [scope, spaces, resources]);
}
