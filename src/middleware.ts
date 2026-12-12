import { NextResponse, type NextRequest } from "next/server";

import {
  buildMiddlewareRateLimitKey,
  rateLimit,
} from "@/lib/api/rate-limit";
import { SESSION_COOKIE, CSRF_COOKIE } from "@/lib/auth/constants";
import {
  CSRF_REQUEST_HEADER,
  csrfCookieOptions,
  generateCsrfTokenBytes,
} from "@/lib/csrf-cookie";

const PUBLIC_PATHS = [
  "/",
  "/products",
  "/cart",
  "/checkout",
  "/login",
  "/register",
  "/faq",
  "/policies",
  "/forbidden",
  "/api/health",
];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.includes(pathname)) {
    return true;
  }
  if (
    pathname.startsWith("/products/") ||
    pathname.startsWith("/category/") ||
    pathname.startsWith("/policies/") ||
    pathname.startsWith("/checkout/") ||
    pathname.startsWith("/api/health") ||
    pathname.startsWith("/api/store/")
  ) {
    return true;
  }
  return false;
}

function withCsrf(request: NextRequest, response: NextResponse): NextResponse {
  if (request.cookies.get(CSRF_COOKIE)?.value) {
    return response;
  }

  const token = generateCsrfTokenBytes();
  const isRedirect = Boolean(response.headers.get("location"));
  const isJsonBody =
    response.headers.get("content-type")?.includes("application/json") ?? false;

  // HTML/App Router: forward token on the request so RSC can read it before Set-Cookie round-trips.
  // Do not rely on response.status === 200 — NextResponse.next() often has status 0 in middleware.
  if (!isRedirect && !isJsonBody) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(CSRF_REQUEST_HEADER, token);
    const next = NextResponse.next({ request: { headers: requestHeaders } });
    next.cookies.set(CSRF_COOKIE, token, csrfCookieOptions);
    return next;
  }

  response.cookies.set(CSRF_COOKIE, token, csrfCookieOptions);
  return response;
}

function apiRateLimitResponse(
  request: NextRequest,
  retryAfterSeconds: number,
): NextResponse {
  return withCsrf(
    request,
    NextResponse.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSeconds) },
      },
    ),
  );
}

function enforceApiRateLimit(
  request: NextRequest,
  pathname: string,
): NextResponse | null {
  if (!pathname.startsWith("/api/")) {
    return null;
  }
  if (pathname.startsWith("/api/health")) {
    return null;
  }

  const limit =
    pathname.startsWith("/api/admin") ? 180 : 120;
  const key = buildMiddlewareRateLimitKey(
    request,
    `api:${pathname.split("/").slice(0, 3).join("/")}`,
    SESSION_COOKIE,
  );
  const result = rateLimit(key, limit, 60_000);
  if (!result.success) {
    return apiRateLimitResponse(request, result.retryAfterSeconds);
  }
  return null;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  const limited = enforceApiRateLimit(request, pathname);
  if (limited) {
    return limited;
  }

  if (pathname.startsWith("/admin")) {
    if (!hasSession) {
      const url = new URL("/login", request.url);
      url.searchParams.set("callbackUrl", pathname);
      return withCsrf(request, NextResponse.redirect(url));
    }
    return withCsrf(request, NextResponse.next());
  }

  if (pathname.startsWith("/account")) {
    if (!hasSession) {
      const url = new URL("/login", request.url);
      url.searchParams.set("callbackUrl", pathname);
      return withCsrf(request, NextResponse.redirect(url));
    }
    return withCsrf(request, NextResponse.next());
  }

  if (!isPublicPath(pathname) && pathname.startsWith("/api/")) {
    if (!hasSession) {
      return withCsrf(
        request,
        NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      );
    }
  }

  return withCsrf(request, NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};