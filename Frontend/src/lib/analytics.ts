import type { BeforeSendEvent } from "@vercel/analytics";

/**
 * Vercel Web Analytics only emits page views, but PDF previews and downloads
 * can surface `/api/backend/...` URLs. Keep the upload/download proxy out of
 * analytics so document traffic is never counted as a page view.
 */
const EXCLUDED_PATH_PREFIXES = ["/api/backend/"];

export function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  try {
    const { pathname } = new URL(event.url, "http://localhost");
    if (EXCLUDED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
      return null;
    }
  } catch {
    // Keep the event when the URL cannot be parsed.
  }
  return event;
}
