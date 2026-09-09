export const DEFAULT_TIME_ZONE = "America/Argentina/Buenos_Aires";

const FALLBACK_TIME_ZONES = [
  "America/Argentina/Buenos_Aires",
  "America/Bogota",
  "America/Lima",
  "America/Mexico_City",
  "America/Montevideo",
  "America/Santiago",
  "America/Sao_Paulo",
  "Europe/Madrid",
  "UTC",
];

export function listTimeZones(): string[] {
  const supported = (
    Intl as typeof Intl & { supportedValuesOf?: (key: string) => string[] }
  ).supportedValuesOf;

  let zones: string[] = FALLBACK_TIME_ZONES;
  try {
    const fromIntl = supported?.("timeZone");
    if (fromIntl && fromIntl.length > 0) zones = fromIntl;
  } catch {
    zones = FALLBACK_TIME_ZONES;
  }

  return [...new Set([DEFAULT_TIME_ZONE, ...zones])].sort();
}
