"use client";

import { Analytics } from "@vercel/analytics/next";
import { beforeSend } from "@/lib/analytics";

/**
 * Client boundary for Vercel Web Analytics. The root layout is a server
 * component, so the `beforeSend` function must be attached here rather than
 * passed across the server/client boundary.
 */
export function VercelAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
