import axios from "axios";
import type { FeedbackLink } from "../hooks/useSnackbar";

export function serverMessage(err: unknown): string | undefined {
  if (!axios.isAxiosError(err) || !err.response || err.response.status >= 500) return undefined;
  const message = err.response.data?.message;
  return typeof message === "string" && message.trim() ? message : undefined;
}

const CODE_LINKS: Record<string, FeedbackLink> = {
  plan_limit: { text: "Mi plan", to: "/mi-plan" },
  subscription_suspended: { text: "Mi plan", to: "/mi-plan" },
};

export function serverLink(err: unknown): FeedbackLink | undefined {
  if (!axios.isAxiosError(err) || !err.response) return undefined;
  const code = err.response.data?.code;
  return typeof code === "string" ? CODE_LINKS[code] : undefined;
}
