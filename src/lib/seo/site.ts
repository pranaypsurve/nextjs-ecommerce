export const SITE_NAME = "Prasiddhi Collections";

/** Logo / compact header when space is tight */
export const SITE_NAME_SHORT = "Prasiddhi";

export const SITE_TAGLINE = "Sarees & kurta sets for every celebration";

export const SITE_DESCRIPTION =
  "Shop Banarasi sarees, kurta sets, kurtis and dupattas at Prasiddhi Collections — women’s ethnic wear with festive offers, free delivery over ₹999 and easy returns across India.";

/** Optional: set NEXT_PUBLIC_WHATSAPP_URL=https://wa.me/91XXXXXXXXXX in production */
export const STORE_WHATSAPP_URL =
  process.env.NEXT_PUBLIC_WHATSAPP_URL?.trim() || null;

function normalizeSiteUrl(raw: string | undefined): string {
  const fallback = "http://localhost:3000";
  const value = (raw ?? fallback).trim().replace(/\/+$/, "");
  try {
    return new URL(value).origin;
  } catch {
    return fallback;
  }
}

/** Canonical origin used for metadataBase, sitemap and JSON-LD. */
export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

/** Truncate to a safe meta-description length without cutting words. */
export function metaDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) {
    return clean;
  }
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** Routes that must never be indexed. Mirrors robots.ts and page-level noindex. */
export const NOINDEX_PATH_PREFIXES = [
  "/admin",
  "/account",
  "/checkout",
  "/cart",
  "/login",
  "/register",
  "/forbidden",
  "/api/",
] as const;