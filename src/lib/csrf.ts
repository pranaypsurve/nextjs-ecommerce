import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";

import { CSRF_COOKIE } from "@/lib/auth/constants";
import { CSRF_REQUEST_HEADER, csrfCookieOptions } from "@/lib/csrf-cookie";

function getCsrfSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set (min 32 characters)");
  }
  return secret;
}

/** Only call from Server Actions or Route Handlers. */
export async function issueCsrfToken(): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const jar = await cookies();
  jar.set(CSRF_COOKIE, token, csrfCookieOptions);
  return token;
}

export async function getCsrfToken(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(CSRF_COOKIE)?.value;
  if (existing) {
    return existing;
  }

  const fromMiddleware = (await headers()).get(CSRF_REQUEST_HEADER);
  if (fromMiddleware) {
    return fromMiddleware;
  }

  // First visit: middleware may have only queued Set-Cookie (no header forwarded).
  return issueCsrfToken();
}

export async function assertCsrfToken(submitted: string | null | undefined): Promise<void> {
  if (!submitted) {
    throw new Error("CSRF_TOKEN_MISSING");
  }
  const jar = await cookies();
  const cookieToken = jar.get(CSRF_COOKIE)?.value;
  const headerToken = (await headers()).get(CSRF_REQUEST_HEADER);
  const expected = cookieToken ?? headerToken;
  if (!expected) {
    throw new Error("CSRF_COOKIE_MISSING");
  }
  const a = Buffer.from(submitted);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new Error("CSRF_INVALID");
  }
}

export function signActionPayload(payload: string): string {
  return createHmac("sha256", getCsrfSecret()).update(payload).digest("hex");
}