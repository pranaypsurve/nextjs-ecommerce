import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";

import { StoreMain, storeLead, storeTitle } from "@/components/store/store-chrome";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Order placed",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ order?: string }>;
};

export default function CheckoutCompletePage({ searchParams }: PageProps) {
  return (
    <StoreMain className="mx-auto max-w-lg text-center">
      <CheckCircle2
        className="mx-auto size-14 text-success"
        aria-hidden
      />
      <h1 className={cn(storeTitle, "mt-6")}>
        Thank you for your order
      </h1>
      <Suspense fallback={<div className="mt-2 h-5" aria-hidden />}>
        <OrderNumber searchParams={searchParams} />
      </Suspense>
      <p className={cn(storeLead, "mt-4")}>
        We sent confirmation to your email. Guest orders are not listed in an
        account — sign in with the same email later if you create a profile.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/products">Continue shopping</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/login?callbackUrl=/account/orders">Sign in</Link>
        </Button>
      </div>
    </StoreMain>
  );
}

async function OrderNumber({ searchParams }: PageProps) {
  const { order: orderNumber } = await searchParams;
  if (!orderNumber) {
    return null;
  }
  return (
    <p className="mt-2 text-sm font-medium tabular-nums text-foreground">
      {orderNumber}
    </p>
  );
}
