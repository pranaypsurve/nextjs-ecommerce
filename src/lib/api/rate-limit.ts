type RateLimitEntry = {
  count: number;
  windowStart: number;
};

const buckets = new Map<string, RateLimitEntry>();

export type RateLimitResult =
  | { success: true }
  | { success: false; retryAfterSeconds: number };

/**
 * In-memory sliding-window rate limiter (per key).
 * Suitable for lightweight protection on health probes; not for multi-instance production without a shared store.
 */
export function rateLimit(
  key: string,
  limit: number = 60,
  windowMs: number = 60_000,
): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || now - existing.windowStart >= windowMs) {
    buckets.set(key, { count: 1, windowStart: now });
    return { success: true };
  }

  if (existing.count >= limit) {
    const retryAfterMs = windowMs - (now - existing.windowStart);
    return {
      success: false,
      retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)),
    };
  }

  existing.count += 1;
  buckets.set(key, existing);
  return { success: true };
}

export function getClientKey(request: Request): string {
  return clientIpFromHeaders(request.headers);
}

export function clientIpFromHeaders(headerStore: Headers): string {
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

/** Middleware: IP + optional session cookie for per-browser limits. */
export function buildMiddlewareRateLimitKey(
  request: import("next/server").NextRequest,
  scope: string,
  sessionCookieName: string,
): string {
  const ip = clientIpFromHeaders(request.headers);
  const session = request.cookies.get(sessionCookieName)?.value;
  if (session) {
    return `${scope}:${ip}:session:${session.slice(0, 16)}`;
  }
  const ua = request.headers.get("user-agent")?.slice(0, 80) ?? "unknown";
  return `${scope}:${ip}:guest:${ua}`;
}