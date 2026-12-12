import Link from "next/link";
import { ArrowLeft, MapPin, Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { updateOrderStatusAction } from "@/features/admin/actions/catalog";
import { OrderStatusBadge } from "@/features/admin/components/order-status-badge";
import type { AdminOrderDetail } from "@/features/admin/repositories/orders";
import { formatAddressMultiline } from "@/lib/addresses/types";
import { formatAdminMoney } from "@/lib/money/admin-display";

type AdminOrderDetailViewProps = {
  order: AdminOrderDetail;
  csrf: string;
  listHref: string;
};

export function AdminOrderDetailView({
  order,
  csrf,
  listHref,
}: AdminOrderDetailViewProps) {
  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
        <Link href={listHref}>
          <ArrowLeft className="size-4" aria-hidden />
          Back to orders
        </Link>
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border/70 bg-card p-5 sm:p-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Order
          </p>
          <h1 className="mt-1 font-mono text-2xl font-semibold tracking-tight">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Placed {order.placedAt}</p>
          <p className="mt-2 text-sm">
            <span className="text-muted-foreground">Customer:</span>{" "}
            <span className="font-medium">{order.customerName}</span> ·{" "}
            <a href={`mailto:${order.email}`} className="text-accent hover:underline">
              {order.email}
            </a>
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <OrderStatusBadge status={order.status} />
          <form action={updateOrderStatusAction} className="flex gap-2">
            <input type="hidden" name="csrf" value={csrf} />
            <input type="hidden" name="orderId" value={order.id} />
            <select
              name="status"
              defaultValue={order.statusRaw}
              aria-label="Update order status"
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            >
              <option value="PENDING">PENDING</option>
              <option value="PAID">PAID</option>
              <option value="FULFILLED">FULFILLED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
            <Button type="submit" size="sm">
              Save status
            </Button>
          </form>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_min(100%,18rem)] lg:items-start">
        <section className="overflow-hidden rounded-xl border border-border/70 bg-card">
          <div className="flex items-center gap-2 border-b border-border/60 bg-secondary/20 px-4 py-3 sm:px-5">
            <Package className="size-4 text-accent" aria-hidden />
            <h2 className="text-sm font-semibold">Line items</h2>
            <span className="ml-auto text-xs text-muted-foreground">
              {order.itemCount} line{order.itemCount === 1 ? "" : "s"}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-xs text-muted-foreground">
                  <th className="px-4 py-2.5 font-medium sm:px-5">Product</th>
                  <th className="px-4 py-2.5 font-medium sm:px-5">SKU</th>
                  <th className="px-4 py-2.5 font-medium sm:px-5">Qty</th>
                  <th className="px-4 py-2.5 font-medium sm:px-5">Unit</th>
                  <th className="px-4 py-2.5 text-right font-medium sm:px-5">Line total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b border-border/50 last:border-0">
                    <td className="px-4 py-3 sm:px-5">
                      <p className="font-medium leading-snug">{item.productName}</p>
                      {item.variantLabel ? (
                        <p className="text-xs text-muted-foreground">{item.variantLabel}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground sm:px-5">
                      {item.sku}
                    </td>
                    <td className="px-4 py-3 tabular-nums sm:px-5">{item.quantity}</td>
                    <td className="px-4 py-3 tabular-nums sm:px-5">
                      {formatAdminMoney(item.unitPriceCents)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums sm:px-5">
                      {formatAdminMoney(item.lineTotalCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-border/70 bg-card p-4 sm:p-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Payment
            </p>
            <Separator className="my-3" />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal ({order.itemCount} items)</span>
              <span className="font-medium tabular-nums">
                {formatAdminMoney(order.totalCents)}
              </span>
            </div>
            <div className="mt-3 flex justify-between border-t border-border/60 pt-3">
              <span className="font-semibold">Total</span>
              <span className="text-lg font-semibold tabular-nums">
                {formatAdminMoney(order.totalCents)}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  {order.currencyCode}
                </span>
              </span>
            </div>
          </div>

          {order.shippingAddress ? (
            <div className="rounded-xl border border-border/70 bg-card p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-accent" aria-hidden />
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  Ship to
                </p>
              </div>
              <address className="mt-3 space-y-0.5 text-sm not-italic leading-relaxed">
                {formatAddressMultiline({
                  firstName: order.shippingAddress.firstName,
                  lastName: order.shippingAddress.lastName,
                  phone: order.shippingAddress.phone,
                  addressLine1: order.shippingAddress.addressLine1,
                  addressLine2: order.shippingAddress.addressLine2 ?? undefined,
                  city: order.shippingAddress.city,
                  state: order.shippingAddress.state,
                  postalCode: order.shippingAddress.postalCode,
                  country: order.shippingAddress.country,
                }).map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No shipping address on file.</p>
          )}
        </aside>
      </div>
    </div>
  );
}