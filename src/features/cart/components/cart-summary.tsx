"use client";

import Image from "next/image";
import Link from "next/link";
import { Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FreeShippingProgress } from "@/features/cart/components/free-shipping-progress";
import { useCart } from "@/features/cart/components/cart-provider";
import { primaryProductImage } from "@/features/products/lib/product-image";
import { calculateShippingMinor } from "@/lib/commerce/shipping";
import { formatCurrency } from "@/lib/utils";

type CartSummaryProps = {
  showCheckoutButton?: boolean;
  /** Checkout variant: list the line items with thumbnails. */
  showItems?: boolean;
};

export function CartSummary({
  showCheckoutButton = true,
  showItems = false,
}: CartSummaryProps) {
  const { items, subtotalCents, isLoading } = useCart();
  const shippingCents = calculateShippingMinor(subtotalCents);
  const totalCents = subtotalCents + shippingCents;

  return (
    <Card className="border-border/70 shadow-sm lg:sticky lg:top-24">
      <CardHeader>
        <CardTitle className="font-display text-xl">Order summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {showItems ? (
          isLoading ? (
            <p className="text-muted-foreground">Loading your bag…</p>
          ) : (
            <ul className="space-y-3">
              {items.map((line) => (
                <li key={line.id} className="flex gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-muted">
                    <Image
                      src={primaryProductImage([line.image])}
                      alt={line.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                    <span className="absolute -right-0 -top-0 flex size-5 items-center justify-center rounded-bl-md bg-primary text-[11px] font-medium text-primary-foreground">
                      {line.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-medium leading-snug">{line.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {line.color} · {line.size}
                    </p>
                  </div>
                  <p className="font-medium tabular-nums">
                    {formatCurrency(line.priceCents * line.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          )
        ) : null}

        {items.length > 0 ? <FreeShippingProgress subtotalCents={subtotalCents} /> : null}

        <div className="space-y-2.5">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums">{formatCurrency(subtotalCents)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shipping</span>
            <span className="tabular-nums">
              {items.length === 0
                ? "—"
                : shippingCents === 0
                  ? "Free"
                  : formatCurrency(shippingCents)}
            </span>
          </div>
        </div>
        <Separator />
        <div className="flex justify-between text-base font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{formatCurrency(totalCents)}</span>
        </div>
        <p className="text-xs text-muted-foreground">Inclusive of all taxes</p>
      </CardContent>
      {showCheckoutButton ? (
        <CardFooter className="flex-col gap-3">
          {items.length === 0 ? (
            <Button className="h-11 w-full" disabled>
              Proceed to checkout
            </Button>
          ) : (
            <Button asChild className="h-11 w-full text-base">
              <Link href="/checkout">
                <Lock className="size-4" aria-hidden />
                Proceed to checkout
              </Link>
            </Button>
          )}
          <Link
            href="/products"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Continue shopping
          </Link>
        </CardFooter>
      ) : null}
    </Card>
  );
}
