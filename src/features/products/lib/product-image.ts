export const PRODUCT_IMAGE_PLACEHOLDER = "/products/placeholder.svg";

export type ImageSizePreset = "thumb" | "card" | "category" | "hero" | "gallery";

/** Local `public/` paths only; remote hotlinks are skipped until you add your own CDN. */
export function normalizeProductImageUrl(url: string | undefined | null): string | null {
  const trimmed = url?.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith("/")) {
    return trimmed;
  }
  return null;
}

export function optimizedImageUrl(
  url: string,
  _preset: ImageSizePreset = "card",
): string {
  return normalizeProductImageUrl(url) ?? PRODUCT_IMAGE_PLACEHOLDER;
}

/** Non-empty local URLs only; falls back to placeholder when none. */
export function productImageUrls(urls: string[]): string[] {
  const cleaned = urls
    .map((url) => normalizeProductImageUrl(url))
    .filter((url): url is string => url != null);
  return cleaned.length > 0 ? cleaned : [PRODUCT_IMAGE_PLACEHOLDER];
}

export function primaryProductImage(urls: string[]): string {
  return productImageUrls(urls)[0]!;
}