/** Reglas de subida de imágenes. Deben coincidir con las del backend. */
export const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp";
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

/**
 * Valida el archivo en el cliente para dar feedback inmediato.
 * El backend revalida igual: esto es solo UX.
 * devuelve mensaje de error, o null si es válido.
 */
export function validateImageFile(file: File): string | null {
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "La imagen supera el máximo de 5 MB.";
  }
  if (!ACCEPTED_IMAGE_TYPES.split(",").includes(file.type)) {
    return "Formato no permitido. Usá JPG, PNG o WEBP.";
  }
  return null;
}
