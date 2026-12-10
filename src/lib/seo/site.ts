export const SITE_NAME = "Meridian";

export const SITE_TAGLINE = "Modern essentials, thoughtfully curated";

export const SITE_DESCRIPTION =
  "Shop curated apparel, footwear, accessories and home essentials at Meridian. Free delivery across India on orders over ₹999, easy returns and secure checkout.";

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
