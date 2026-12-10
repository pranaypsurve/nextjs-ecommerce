import {
  CURRENCY_LOCALE,
  STORE_CURRENCY,
  type SupportedCurrency,
} from "@/lib/money/constants";

/**
 * Format DB minor units for admin tables (₹1,500 — no fake ".00" on whole rupees).
 */
export function formatAdminMoney(
  amountMinor: number,
  currency: SupportedCurrency = STORE_CURRENCY,
): string {
  const major = amountMinor / 100;
  return new Intl.NumberFormat(CURRENCY_LOCALE[currency], {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: currency === "INR" ? 0 : 2,
  }).format(major);
}