import {
  CURRENCY_LOCALE,
  STORE_CURRENCY,
  type SupportedCurrency,
} from "@/lib/money/constants";

/** Format minor units (paise for INR, cents for USD). */
export function formatMoney(
  amountMinor: number,
  currency: SupportedCurrency = STORE_CURRENCY,
): string {
  return new Intl.NumberFormat(CURRENCY_LOCALE[currency], {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "INR" ? 0 : 2,
  }).format(amountMinor / 100);
}