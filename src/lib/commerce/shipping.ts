/**
 * Single source of truth for shipping (minor units: paise).
 * Used by the cart UI and re-computed on the server when an order is placed.
 */
export const FREE_SHIPPING_THRESHOLD_MINOR = 99_900; // ₹999
export const FLAT_SHIPPING_MINOR = 1_200; // ₹12

export function calculateShippingMinor(subtotalMinor: number): number {
  if (subtotalMinor <= 0) {
    return 0;
  }
  return subtotalMinor >= FREE_SHIPPING_THRESHOLD_MINOR ? 0 : FLAT_SHIPPING_MINOR;
}

export function amountToFreeShippingMinor(subtotalMinor: number): number {
  if (subtotalMinor <= 0) {
    return FREE_SHIPPING_THRESHOLD_MINOR;
  }
  return Math.max(0, FREE_SHIPPING_THRESHOLD_MINOR - subtotalMinor);
}

export function freeShippingProgress(subtotalMinor: number): number {
  if (subtotalMinor <= 0) {
    return 0;
  }
  return Math.min(1, subtotalMinor / FREE_SHIPPING_THRESHOLD_MINOR);
}
