import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";

import { StoreMain } from "@/components/store/store-chrome";
import { Skeleton } from "@/components/ui/skeleton";
import { listUserAddresses } from "@/features/account/repositories/addresses";
import { CartSummary } from "@/features/cart/components/cart-summary";
import { CheckoutForm } from "@/features/checkout/components/checkout-form";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <StoreMain tight>
      <header className="mb-8">
        <h1 className="font-display text-3xl tracking-tight sm:text-4xl">Checkout</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your delivery details and review your order.
        </p>
      </header>
      <Suspense fallback={<CheckoutFallback />}>
        <CheckoutContent />
      </Suspense>
    </StoreMain>
  );
}

async function CheckoutContent() {
  await connection();
  const user = await getCurrentUser();
  const savedAddresses = user ? await listUserAddresses(user.id) : [];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_min(100%,24rem)] lg:gap-12">
      <CheckoutForm
        defaultEmail={user?.email ?? ""}
        isLoggedIn={user != null}
        savedAddresses={savedAddresses}
      />
      <CartSummary showCheckoutButton={false} showItems />
    </div>
  );
}

function CheckoutFallback() {
  return (
    <div
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_min(100%,24rem)] lg:gap-12"
      aria-hidden
    >
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
      <Skeleton className="h-72 w-full" />
    </div>
  );
}
