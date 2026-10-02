export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 64;

export function passwordLengthError(value: string): string | null {
  if (value.length < MIN_PASSWORD || value.length > MAX_PASSWORD)
    return `La contraseña debe tener entre ${MIN_PASSWORD} y ${MAX_PASSWORD} caracteres.`;
  return null;
}
