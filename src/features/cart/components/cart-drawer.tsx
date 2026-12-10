"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { storeBody } from "@/components/store/store-chrome";
import { CartLineItems } from "@/features/cart/components/cart-line-items";
import { FreeShippingProgress } from "@/features/cart/components/free-shipping-progress";
import { useCart } from "@/features/cart/components/cart-provider";
import { calculateShippingMinor } from "@/lib/commerce/shipping";
import { cn, formatCurrency } from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotalCents,
    isLoading,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  const shippingCents = calculateShippingMinor(subtotalCents);
  const totalCents = subtotalCents + shippingCents;

  return (
    <Sheet open={isDrawerOpen} onOpenChange={(open) => !open && closeDrawer()}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border/70 px-5 py-4 text-left">
          <SheetTitle className="flex items-center gap-2 text-base font-semibold">
            <ShoppingBag className="size-5 text-accent" aria-hidden />
            Your bag
            {itemCount > 0 ? (
              <span className="text-sm font-normal text-muted-foreground">
                ({itemCount} {itemCount === 1 ? "item" : "items"})
              </span>
            ) : null}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Review items and checkout
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {isLoading ? (
              <p className={cn(storeBody, "text-center py-8")}>Loading bag…</p>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-center">
                <ShoppingBag
                  className="size-12 text-muted-foreground/50"
                  aria-hidden
                />
                <p className="mt-4 text-sm font-medium text-foreground">
                  Your bag is empty
                </p>
                <p className={cn(storeBody, "mt-2 max-w-xs")}>
                  Browse the collection and add something you love.
                </p>
                <Button asChild className="mt-6">
                  <Link href="/products" onClick={closeDrawer}>
                    Shop now
                  </Link>
                </Button>
              </div>
            ) : (
              <CartLineItems
                items={items}
                updateQuantity={updateQuantity}
                removeItem={removeItem}
                variant="drawer"
              />
            )}
          </div>

          {items.length > 0 ? (
            <footer className="border-t border-border/70 bg-secondary/30 px-5 py-4">
              <div className="mb-4">
                <FreeShippingProgress subtotalCents={subtotalCents} />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium tabular-nums">
                    {formatCurrency(subtotalCents)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="tabular-nums">
                    {shippingCents === 0 ? "Free" : formatCurrency(shippingCents)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border/60 pt-2 text-base font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatCurrency(totalCents)}
                  </span>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <Button asChild size="lg" className="w-full">
                  <Link href="/checkout" onClick={closeDrawer}>
                    Checkout
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/cart" onClick={closeDrawer}>
                    View full cart
                  </Link>
                </Button>
              </div>
            </footer>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}