export const PRODUCT_IMAGE_PLACEHOLDER = "/products/placeholder.svg";

export function normalizeProductImageUrl(url: string | undefined | null): string | null {
  const trimmed = url?.trim();
  if (!trimmed) {
    return null;
  }
  return trimmed;
}

/** Non-empty URLs only; falls back to placeholder when none. */
export function productImageUrls(urls: string[]): string[] {
  const cleaned = urls
    .map((url) => normalizeProductImageUrl(url))
    .filter((url): url is string => url != null);
  return cleaned.length > 0 ? cleaned : [PRODUCT_IMAGE_PLACEHOLDER];
}

export function primaryProductImage(urls: string[]): string {
  return productImageUrls(urls)[0]!;
}