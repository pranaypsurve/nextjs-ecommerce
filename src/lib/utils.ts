import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { formatMoney } from "@/lib/money/format";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** @deprecated Use formatMoney — kept for call sites; always uses store currency (INR). */
export function formatCurrency(amountMinor: number): string {
  return formatMoney(amountMinor);
}