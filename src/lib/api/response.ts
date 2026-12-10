import { NextResponse } from "next/server";

export function jsonResponse<T>(
  body: T,
  init?: ResponseInit & { headers?: HeadersInit },
): NextResponse<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("X-Content-Type-Options", "nosniff");

  return NextResponse.json(body, {
    ...init,
    headers,
  });
}