"use client";

import { Truck } from "lucide-react";

import {
  amountToFreeShippingMinor,
  freeShippingProgress,
} from "@/lib/commerce/shipping";
import { formatCurrency } from "@/lib/utils";

export function FreeShippingProgress({ subtotalCents }: { subtotalCents: number }) {
  const remaining = amountToFreeShippingMinor(subtotalCents);
  const progress = freeShippingProgress(subtotalCents);
  const unlocked = remaining === 0;

  return (
    <div className="rounded-lg bg-secondary/60 p-3" role="status">
      <p className="flex items-center gap-2 text-sm">
        <Truck
          className={unlocked ? "size-4 text-success" : "size-4 text-accent"}
          aria-hidden
        />
        {unlocked ? (
          <span className="font-medium text-success">
            You&apos;ve unlocked free delivery!
          </span>
        ) : (
          <span>
            Add <strong className="tabular-nums">{formatCurrency(remaining)}</strong>{" "}
            more for <strong>free delivery</strong>
          </span>
        )}
      </p>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-border"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-label="Progress to free delivery"
      >
        <div
          className={
            unlocked
              ? "h-full rounded-full bg-success transition-all duration-500"
              : "h-full rounded-full bg-accent transition-all duration-500"
          }
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}
