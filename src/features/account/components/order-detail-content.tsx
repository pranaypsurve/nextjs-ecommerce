import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  HelpCircle,
  Mail,
  Package,
  Receipt,
  ShoppingBag,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AccountOrderStatusBadge } from "@/features/account/components/order-status-badge";
import { OrderStatusTimeline } from "@/features/account/components/order-status-timeline";
import { getMyOrder } from "@/features/account/repositories/orders";
import { formatAddressMultiline } from "@/lib/addresses/types";
import { safeParseUuidParam } from "@/lib/validation/ids";

export async function OrderDetailContent({ orderId }: { orderId: string }) {
  await connection();

  const parsed = safeParseUuidParam(orderId);
  if (!parsed.success) {
    notFound();
  }

  const order = await getMyOrder(parsed.data);
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
          <Link href="/account/orders">
            <ArrowLeft className="size-4" aria-hidden />
            All orders
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm" className="gap-1.5">
          <Link href="/products">
            <ShoppingBag className="size-4" aria-hidden />
            Continue shopping
          </Link>
        </Button>
      </div>

      <header className="overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-br from-card via-card to-secondary/40 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Order details
            </p>
            <h1 className="tabular-nums text-2xl font-semibold tracking-tight sm:text-3xl">
              {order.orderNumber}
            </h1>
            <p className="text-sm text-muted-foreground">
              Placed {order.placedAt}
            </p>
          </div>
          <AccountOrderStatusBadge status={order.status} />
        </div>
        <div className="mt-6">
          <OrderStatusTimeline status={order.status} placedAt={order.placedAt} />
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_min(100%,20rem)] lg:items-start">
        <div>
          <section className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm">
            <div className="flex items-center gap-2 border-b border-border/60 bg-secondary/20 px-5 py-4 sm:px-6">
              <Package className="size-4 text-accent" aria-hidden />
              <h2 className="text-base font-semibold">Items purchased</h2>
              <span className="ml-auto text-sm text-muted-foreground">
                {order.itemCount} line{order.itemCount === 1 ? "" : "s"}
              </span>
            </div>
            <ul className="divide-y divide-border/70">
              {order.items.map((item) => (
                <li
                  key={`${item.sku}-${item.name}`}
                  className="flex flex-wrap gap-4 px-5 py-5 sm:px-6"
                >
                  <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg border border-border/60 bg-secondary/40 text-center">
                    <span className="text-lg font-semibold tabular-nums leading-none">
                      {item.quantity}
                    </span>
                    <span className="mt-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                      qty
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-medium leading-snug">{item.name}</p>
                    {item.variantLabel ? (
                      <p className="text-sm text-muted-foreground">
                        {item.variantLabel}
                      </p>
                    ) : null}
                    <p className="tabular-nums text-xs text-muted-foreground">
                      SKU {item.sku}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {item.unitPrice} each
                    </p>
                  </div>
                  <p className="text-base font-semibold tabular-nums">
                    {item.lineTotal}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6 rounded-xl border border-dashed border-border/80 bg-muted/15 px-5 py-4 sm:px-6">
            <div className="flex gap-3">
              <HelpCircle
                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <div className="text-sm">
                <p className="font-medium">Need help with this order?</p>
                <p className="mt-1 text-muted-foreground">
                  Reply to your order confirmation email or contact support with
                  order{" "}
                  <span className="tabular-nums text-foreground">
                    {order.orderNumber}
                  </span>
                  .
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm">
            <div className="flex items-center gap-2 border-b border-border/60 bg-secondary/20 px-5 py-4">
              <Receipt className="size-4 text-accent" aria-hidden />
              <h2 className="text-base font-semibold">Order summary</h2>
            </div>
            <div className="space-y-3 px-5 py-5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Date</span>
                <span className="text-right font-medium">
                  {order.placedDate}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {order.placedTime} IST
                  </span>
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Items</span>
                <span className="font-medium">{order.itemCount}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Mail className="size-3.5" aria-hidden />
                  Email
                </span>
                <span className="max-w-[11rem] truncate text-right font-medium">
                  {order.email}
                </span>
              </div>
              <Separator />
              <div className="flex items-baseline justify-between gap-4 pt-1">
                <span className="text-base font-semibold">Total paid</span>
                <span className="text-xl font-semibold tabular-nums tracking-tight text-foreground">
                  {order.total}
                </span>
              </div>
            </div>
          </div>
          {order.shippingAddress ? (
            <div className="overflow-hidden rounded-xl border border-border/70 bg-card px-5 py-4 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Ship to
              </p>
              <address className="mt-2 space-y-0.5 text-sm not-italic leading-relaxed text-foreground">
                {formatAddressMultiline(order.shippingAddress).map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
          ) : (
            <p className="px-1 text-xs leading-relaxed text-muted-foreground">
              No shipping address on file for this order.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}