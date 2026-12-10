/** Storefront / admin display timezone (IST). Use explicitly to avoid SSR/client drift. */
export const STORE_DISPLAY_TIMEZONE = "Asia/Kolkata";

const DISPLAY_LOCALE = "en-IN";

/**
 * Normalizes Prisma `Date`, ISO strings, or DB-style `YYYY-MM-DD HH:mm:ss` as UTC.
 */
export function toUtcDate(value: Date | string): Date {
  if (value instanceof Date) {
    return value;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return new Date(NaN);
  }
  if (/[zZ]$/.test(trimmed) || /[+-]\d{2}:\d{2}$/.test(trimmed)) {
    return new Date(trimmed);
  }
  const iso = trimmed.includes("T")
    ? trimmed
    : trimmed.replace(" ", "T");
  return new Date(iso.endsWith("Z") ? iso : `${iso}Z`);
}

/** e.g. "06 Dec 2026, 10:31 pm" (IST) */
export function formatStoreDateTime(
  value: Date | string,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = toUtcDate(value);
  return new Intl.DateTimeFormat(DISPLAY_LOCALE, {
    timeZone: STORE_DISPLAY_TIMEZONE,
    dateStyle: "medium",
    timeStyle: "short",
    ...options,
  }).format(date);
}

/** e.g. "06 Dec 2026" (IST calendar day) */
export function formatStoreDate(value: Date | string): string {
  const date = toUtcDate(value);
  return new Intl.DateTimeFormat(DISPLAY_LOCALE, {
    timeZone: STORE_DISPLAY_TIMEZONE,
    dateStyle: "medium",
  }).format(date);
}

/** ISO UTC for APIs and sorting — always ends with Z */
export function toUtcIsoString(value: Date | string): string {
  return toUtcDate(value).toISOString();
}