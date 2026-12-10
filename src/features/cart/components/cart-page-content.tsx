"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StoreMain } from "@/components/store/store-chrome";
import { CartLineItems } from "@/features/cart/components/cart-line-items";
import { CartSummary } from "@/features/cart/components/cart-summary";
import { useCart } from "@/features/cart/components/cart-provider";
import { Skeleton } from "@/components/ui/skeleton";

export function CartPageContent() {
  const { items, itemCount, updateQuantity, removeItem, isLoading } = useCart();

  if (isLoading) {
    return (
      <StoreMain tight>
        <Skeleton className="h-10 w-56" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </StoreMain>
    );
  }

  if (items.length === 0) {
    return (
      <StoreMain className="text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-secondary">
          <ShoppingBag className="size-7 text-muted-foreground" aria-hidden />
        </span>
        <h1 className="mt-6 font-display text-3xl tracking-tight sm:text-4xl">
          Your bag is empty
        </h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Looks like you haven&apos;t added anything yet. Explore the collection
          and find something you love.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/products">Start shopping</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/products?sort=newest">New arrivals</Link>
          </Button>
        </div>
      </StoreMain>
    );
  }

  return (
    <StoreMain tight>
      <header className="mb-8 flex items-baseline justify-between gap-4">
        <h1 className="font-display text-3xl tracking-tight sm:text-4xl">
          Shopping bag
        </h1>
        <p className="text-sm text-muted-foreground">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </p>
      </header>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_min(100%,22rem)] lg:gap-10">
        <CartLineItems
          items={items}
          updateQuantity={updateQuantity}
          removeItem={removeItem}
          variant="page"
        />
        <CartSummary />
      </div>
    </StoreMain>
  );
}
