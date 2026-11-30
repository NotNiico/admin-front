import type { FieldDef, FormFeedback, FormValues } from "../hooks/useFormModal";

export interface OrganizationLocation {
  address: string | null;
  neighborhood: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
}

export const PUBLISHING_NEEDS_LOCATION = "Necesario para publicar coworking";

export function locationFields(hidden?: (values: FormValues) => boolean): FieldDef[] {
  return [
    { type: "text", name: "address", label: "Dirección", maxLength: 200, hidden },
    {
      type: "row",
      hidden,
      fields: [
        { type: "text", name: "neighborhood", label: "Barrio", maxLength: 80 },
        { type: "text", name: "city", label: "Ciudad", maxLength: 80 },
      ],
    },
    {
      type: "row",
      label: "Coordenadas (si las dejás vacías se calculan desde la dirección; si cambiás la dirección se vuelven a calcular)",
      hidden,
      fields: [
        { type: "text", name: "latitude", label: "Latitud" },
        { type: "text", name: "longitude", label: "Longitud" },
      ],
    },
  ];
}

export function locationFormValues(location: OrganizationLocation): FormValues {
  return {
    address: location.address ?? "",
    neighborhood: location.neighborhood ?? "",
    city: location.city ?? "",
    latitude: location.latitude === null ? "" : String(location.latitude),
    longitude: location.longitude === null ? "" : String(location.longitude),
  };
}

export function hasCompleteLocation(location: OrganizationLocation): boolean {
  return Boolean(location.address && location.city && location.latitude !== null && location.longitude !== null);
}

export function parseCoordinate(value: string): number | null {
  const text = value.trim().replace(",", ".");
  if (!text) return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}

export function locationLine(location: Pick<OrganizationLocation, "neighborhood" | "city">): string {
  return [location.neighborhood, location.city].filter(Boolean).join(" · ");
}

export function mapUrl(latitude: number, longitude: number): string {
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`;
}

export function validateLocation(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const latText = String(values.latitude ?? "").trim();
  const lngText = String(values.longitude ?? "").trim();
  const latitude = parseCoordinate(latText);
  const longitude = parseCoordinate(lngText);

  if (latText && latitude === null) errors.latitude = "Número inválido";
  else if (latitude !== null && (latitude < -90 || latitude > 90)) errors.latitude = "Entre -90 y 90";

  if (lngText && longitude === null) errors.longitude = "Número inválido";
  else if (longitude !== null && (longitude < -180 || longitude > 180)) errors.longitude = "Entre -180 y 180";

  if (!latText !== !lngText) {
    if (!latText) errors.latitude = "Van juntas: cargá las dos o ninguna";
    if (!lngText) errors.longitude = "Van juntas: cargá las dos o ninguna";
  }

  if (values.coworkingPublicEnabled) {
    if (!String(values.address ?? "").trim()) errors.address = PUBLISHING_NEEDS_LOCATION;
    if (!String(values.city ?? "").trim()) errors.city = PUBLISHING_NEEDS_LOCATION;
  }

  return errors;
}

export function readLocation(values: FormValues, original?: OrganizationLocation): OrganizationLocation {
  const text = (name: string) => String(values[name] ?? "").trim() || null;
  const errors = validateLocation(values);
  const location: OrganizationLocation = {
    address: text("address"),
    neighborhood: text("neighborhood"),
    city: text("city"),
    latitude: !errors.latitude && !errors.longitude ? parseCoordinate(String(values.latitude ?? "")) : null,
    longitude: !errors.latitude && !errors.longitude ? parseCoordinate(String(values.longitude ?? "")) : null,
  };

  const addressChanged =
    original !== undefined &&
    (location.address !== original.address ||
      location.neighborhood !== original.neighborhood ||
      location.city !== original.city);
  const coordinatesUntouched =
    original !== undefined && location.latitude === original.latitude && location.longitude === original.longitude;

  return addressChanged && coordinatesUntouched ? { ...location, latitude: null, longitude: null } : location;
}

export function geocodingWarning(saved: OrganizationLocation): FormFeedback | undefined {
  return saved.address && saved.latitude === null
    ? {
        message: "Se guardó, pero no se encontró la dirección en el mapa. Podés cargar las coordenadas a mano.",
        severity: "warning",
      }
    : undefined;
}
