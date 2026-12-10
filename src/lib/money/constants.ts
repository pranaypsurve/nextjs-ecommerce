/** ISO 4217 codes the admin can maintain (Medusa-style multi-currency). */
export const SUPPORTED_CURRENCIES = ["INR", "USD"] as const;

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

/** Storefront checkout and display currency. */
export const STORE_CURRENCY: SupportedCurrency = "INR";

export const CURRENCY_LOCALE: Record<SupportedCurrency, string> = {
  INR: "en-IN",
  USD: "en-US",
};