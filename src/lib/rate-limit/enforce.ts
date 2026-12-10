import { cookies, headers } from "next/headers";

import { rateLimit, type RateLimitResult } from "@/lib/api/rate-limit";
import { SESSION_COOKIE } from "@/lib/auth/constants";

export type RateLimitOptions = {
  limit?: number;
  windowMs?: number;
};

function clientIpFromHeaders(headerStore: Headers): string {
  const forwarded = headerStore.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "anonymous";
  }
  const realIp = headerStore.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }
  return "anonymous";
}

/** IP + session (or browser user-agent when guest) for server actions. */
export async function buildRateLimitKey(scope: string): Promise<string> {
  const hdrs = await headers();
  const jar = await cookies();
  const ip = clientIpFromHeaders(hdrs);
  const session = jar.get(SESSION_COOKIE)?.value;
  if (session) {
    return `${scope}:${ip}:session:${session.slice(0, 16)}`;
  }
  const ua = hdrs.get("user-agent")?.slice(0, 80) ?? "unknown";
  return `${scope}:${ip}:guest:${ua}`;
}

export async function checkServerRateLimit(
  scope: string,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const { limit = 60, windowMs = 60_000 } = options;
  const key = await buildRateLimitKey(scope);
  return rateLimit(key, limit, windowMs);
}

export function rateLimitErrorMessage(retryAfterSeconds: number): string {
  return `Too many requests. Please wait ${retryAfterSeconds} second${
    retryAfterSeconds === 1 ? "" : "s"
  } and try again.`;
}