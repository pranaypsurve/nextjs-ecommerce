/** Format integer paise (minor INR units) as a localized currency string. */
export function formatPaiseToINR(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

/** Basis points to percent label (1800 → "18%", 500 → "5%"). */
export function formatBpsToPercent(bps: number): string {
  const whole = bps / 100;
  const formatted =
    Number.isInteger(whole) ? String(whole) : whole.toFixed(2).replace(/\.?0+$/, "");
  return `${formatted}%`;
}