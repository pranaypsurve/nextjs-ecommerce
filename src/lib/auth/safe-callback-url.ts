const DEFAULT_FALLBACK = "/account";

/**
 * Only same-origin relative paths (open-redirect safe).
 */
export function safeCallbackUrl(
  raw: string | null | undefined,
  fallback = DEFAULT_FALLBACK,
): string {
  const value = (raw ?? fallback).trim();
  if (!value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  if (value.includes("\\") || value.includes("\0")) {
    return fallback;
  }
  return value;
}