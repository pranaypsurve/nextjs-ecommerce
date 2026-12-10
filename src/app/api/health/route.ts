import { getClientKey, rateLimit } from "@/lib/api/rate-limit";
import { jsonResponse } from "@/lib/api/response";

const CACHE_HEADERS: HeadersInit = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
};

export async function GET(request: Request) {
  const clientKey = getClientKey(request);
  const limitResult = rateLimit(`health:${clientKey}`, 120, 60_000);

  if (!limitResult.success) {
    return jsonResponse(
      { status: "error", message: "Too many requests" },
      {
        status: 429,
        headers: {
          ...CACHE_HEADERS,
          "Retry-After": String(limitResult.retryAfterSeconds),
        },
      },
    );
  }

  try {
    const payload = {
      status: "ok" as const,
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
    };

    return jsonResponse(payload, {
      status: 200,
      headers: CACHE_HEADERS,
    });
  } catch {
    return jsonResponse(
      {
        status: "error" as const,
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: CACHE_HEADERS,
      },
    );
  }
}