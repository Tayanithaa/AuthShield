import { NextRequest } from "next/server";

/**
 * Extract the client IP address from the request.
 * Uses x-forwarded-for header (set by Vercel / reverse proxy),
 * falls back to the request's own IP.
 */
export function getIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    // x-forwarded-for can be a comma-separated list; first is the client
    return forwarded.split(",")[0].trim();
  }
  // In Next.js App Router there is no req.socket — use the geo/ip header
  return req.headers.get("x-real-ip") ?? "unknown";
}
