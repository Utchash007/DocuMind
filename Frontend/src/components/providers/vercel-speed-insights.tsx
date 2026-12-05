"use client";

import { SpeedInsights } from "@vercel/speed-insights/next";

/**
 * Client boundary for Vercel Speed Insights. The root layout is a server
 * component, so this component must be rendered on the client side.
 */
export function VercelSpeedInsights() {
  return <SpeedInsights />;
}
