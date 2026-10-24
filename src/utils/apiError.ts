import axios from "axios";

export function serverMessage(err: unknown): string | undefined {
  if (!axios.isAxiosError(err) || !err.response || err.response.status >= 500) return undefined;
  const message = err.response.data?.message;
  return typeof message === "string" && message.trim() ? message : undefined;
}
