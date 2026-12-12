"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  optimizedImageUrl,
  primaryProductImage,
} from "@/features/products/lib/product-image";
import { cn, formatCurrency } from "@/lib/utils";

import type { CartLineItem } from "@/features/cart/types";

type CartLineItemsProps = {
  items: CartLineItem[];
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  variant?: "page" | "drawer";
};

export function CartLineItems({
  items,
  updateQuantity,
  removeItem,
  variant = "page",
}: CartLineItemsProps) {
  const compact = variant === "drawer";

  return (
    <ul className={cn("space-y-3", compact && "space-y-4")}>
      {items.map((line) => {
        const imageSrc = optimizedImageUrl(
          primaryProductImage([line.image]),
          "thumb",
        );
        return (
          <li
            key={line.id}
            className={cn(
              "flex gap-3 rounded-xl border border-border/70 bg-card",
              compact ? "p-3" : "gap-4 p-4 transition-shadow hover:shadow-sm",
            )}
          >
            <div
              className={cn(
                "relative shrink-0 overflow-hidden rounded-md bg-muted",
                compact ? "size-20" : "size-24",
              )}
            >
              <Image
                src={imageSrc}
                alt={line.name}
                fill
                className="object-cover"
                sizes={compact ? "80px" : "96px"}
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    href={`/products/${line.slug}`}
                    className="line-clamp-2 text-sm font-medium leading-snug hover:underline"
                  >
                    {line.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {line.color} · {line.size}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="shrink-0 text-muted-foreground"
                  aria-label={`Remove ${line.name}`}
                  onClick={() => removeItem(line.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center rounded-md border">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Decrease quantity"
                    onClick={() => updateQuantity(line.id, line.quantity - 1)}
                  >
                    <Minus className="size-4" />
                  </Button>
                  <Input
                    className="h-8 w-12 border-0 text-center text-sm shadow-none"
                    value={line.quantity}
                    readOnly
                    aria-label="Quantity"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Increase quantity"
                    onClick={() => updateQuantity(line.id, line.quantity + 1)}
                  >
                    <Plus className="size-4" />
                  </Button>
                </div>
                <p className="text-sm font-semibold tabular-nums">
                  {formatCurrency(line.priceCents * line.quantity)}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}