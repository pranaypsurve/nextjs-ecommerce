import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Mail, MapPin, MessageCircle, Package, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  updateOrderShippingFormAction,
  updateOrderStatusFormAction,
} from "@/app/admin/orders/[id]/actions";
import { AdminCopyButton } from "@/features/admin/components/admin-copy-button";
import { OrderStatusBadge } from "@/features/admin/components/order-status-badge";
import { PaymentStatusBadge } from "@/features/admin/components/payment-status-badge";
import { ORDER_STATUS_LABELS } from "@/features/admin/lib/order-display";
import type { AdminOrderDetail } from "@/features/admin/repositories/orders";
import {
  optimizedImageUrl,
  PRODUCT_IMAGE_PLACEHOLDER,
} from "@/features/products/lib/product-image";
import { formatAddressMultiline } from "@/lib/addresses/types";
import { formatAdminMoney } from "@/lib/money/admin-display";

type AdminOrderDetailViewProps = {
  order: AdminOrderDetail;
  csrf: string;
  listHref: string;
};

function whatsAppHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized =
    digits.length === 10 ? `91${digits}` : digits.startsWith("91") ? digits : digits;
  return `https://wa.me/${normalized}`;
}

export function AdminOrderDetailView({
  order,
  csrf,
  listHref,
}: AdminOrderDetailViewProps) {
  const statusOptions = [
    order.statusRaw,
    ...order.allowedNextStatuses.filter((s) => s !== order.statusRaw),
  ];

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
        <Link href={listHref}>
          <ArrowLeft className="size-4" aria-hidden />
          Back to orders
        </Link>
      </Button>

      <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border/70 bg-card p-5 sm:p-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Order
          </p>
          <h1 className="mt-1 font-mono text-2xl font-semibold tracking-tight">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{order.placedAtLabel}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>
        <form
          action={updateOrderStatusFormAction}
          className="flex max-w-md flex-col gap-2 sm:items-end"
        >
          <input type="hidden" name="csrf" value={csrf} />
          <input type="hidden" name="orderId" value={order.id} />
          <label className="w-full text-xs text-muted-foreground">
            Next status
            <select
              name="status"
              defaultValue={order.statusRaw}
              aria-label="Update order status"
              className="mt-1 flex h-9 w-full min-w-[10rem] rounded-md border border-input bg-background px-2 text-sm"
            >
              {statusOptions.map((value) => (
                <option key={value} value={value}>
                  {ORDER_STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="w-full text-xs text-muted-foreground">
            Reason (required for cancellation)
            <textarea
              name="reason"
              rows={2}
              className="mt-1 w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm"
              placeholder="Internal note for audit log"
            />
          </label>
          <Button type="submit" size="sm" className="h-9 w-full sm:w-auto">
            Update status
          </Button>
        </form>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-xl border border-border/70 bg-card">
            <div className="flex items-center gap-2 border-b border-border/60 bg-secondary/20 px-4 py-3 sm:px-5">
              <Package className="size-4 text-accent" aria-hidden />
              <h2 className="text-sm font-semibold">Line items (snapshot)</h2>
              <span className="ml-auto text-xs text-muted-foreground">
                {order.itemCount} line{order.itemCount === 1 ? "" : "s"}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] text-sm">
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
                  {order.items.map((item) => {
                    const thumb = optimizedImageUrl(
                      item.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER,
                      "thumb",
                    );
                    return (
                      <tr key={item.id} className="border-b border-border/50 last:border-0">
                        <td className="px-4 py-3 sm:px-5">
                          <div className="flex gap-3">
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                              <Image
                                src={thumb}
                                alt=""
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium leading-snug">{item.productName}</p>
                              {item.variantLabel ? (
                                <p className="text-xs text-muted-foreground">
                                  {item.variantLabel}
                                </p>
                              ) : null}
                              {item.productSlug ? (
                                <Link
                                  href={`/products/${item.productSlug}`}
                                  className="text-xs text-accent hover:underline"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  View on store
                                </Link>
                              ) : null}
                            </div>
                          </div>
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
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t border-border/60 bg-secondary/10 px-4 py-4 sm:px-5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Order totals
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="font-medium tabular-nums">
                    {formatAdminMoney(order.subtotalCents)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd className="font-medium tabular-nums">
                    {order.shippingCents === 0
                      ? "Free"
                      : formatAdminMoney(order.shippingCents)}
                  </dd>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between gap-4 text-base">
                  <dt className="font-semibold">Grand total</dt>
                  <dd className="font-semibold tabular-nums">
                    {formatAdminMoney(order.totalCents)}{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      {order.currencyCode}
                    </span>
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-muted-foreground">
                GST split, coupons, and invoices are not in this build — totals are
                subtotal + shipping only.
              </p>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-border/70 bg-card p-4 sm:p-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Customer
            </p>
            <p className="mt-2 font-medium">{order.customerName}</p>
            <div className="mt-1 flex items-center gap-1">
              <a
                href={`mailto:${order.email}`}
                className="min-w-0 truncate text-sm text-accent hover:underline"
              >
                {order.email}
              </a>
              <AdminCopyButton value={order.email} label="Email" />
              <Button asChild variant="ghost" size="icon" className="size-8 shrink-0">
                <a href={`mailto:${order.email}`} aria-label="Email customer">
                  <Mail className="size-3.5" aria-hidden />
                </a>
              </Button>
            </div>
            {order.phone ? (
              <div className="mt-2 flex items-center gap-1">
                <a href={`tel:${order.phone}`} className="text-sm font-medium tabular-nums">
                  {order.phone}
                </a>
                <AdminCopyButton value={order.phone} label="Phone" />
                <Button asChild variant="ghost" size="icon" className="size-8 shrink-0">
                  <a href={`tel:${order.phone}`} aria-label="Call customer">
                    <Phone className="size-3.5" aria-hidden />
                  </a>
                </Button>
                <Button asChild variant="ghost" size="icon" className="size-8 shrink-0">
                  <a
                    href={whatsAppHref(order.phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp customer"
                  >
                    <MessageCircle className="size-3.5" aria-hidden />
                  </a>
                </Button>
              </div>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              {order.isGuest ? (
                <Badge variant="secondary">Guest checkout</Badge>
              ) : (
                <Badge variant="secondary">Registered account</Badge>
              )}
              {order.userId ? (
                <span className="text-xs text-muted-foreground">
                  {order.customerOrderCount} order
                  {order.customerOrderCount === 1 ? "" : "s"} on file
                </span>
              ) : null}
            </div>
          </section>

          <section className="rounded-xl border border-border/70 bg-card p-4 sm:p-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Shipping & tracking
            </p>
            <form action={updateOrderShippingFormAction} className="mt-3 space-y-2">
              <input type="hidden" name="csrf" value={csrf} />
              <input type="hidden" name="orderId" value={order.id} />
              <label className="block text-xs text-muted-foreground">
                Courier
                <input
                  name="courierName"
                  defaultValue={order.courierName ?? ""}
                  className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                />
              </label>
              <label className="block text-xs text-muted-foreground">
                Tracking number
                <input
                  name="trackingNumber"
                  defaultValue={order.trackingNumber ?? ""}
                  className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                />
              </label>
              <label className="block text-xs text-muted-foreground">
                Tracking URL (optional)
                <input
                  name="trackingUrl"
                  type="url"
                  defaultValue={order.trackingUrl ?? ""}
                  className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" name="markAsShipped" className="size-4 rounded border-input" />
                Mark as shipped (valid transitions only)
              </label>
              <Button type="submit" size="sm" className="w-full">
                Save shipping
              </Button>
            </form>
            {order.trackingNumber ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Current: {order.courierName} · {order.trackingNumber}
              </p>
            ) : null}
          </section>

          {order.refunds.length > 0 ? (
            <section className="rounded-xl border border-border/70 bg-card p-4 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Refunds
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {order.refunds.map((refund) => (
                  <li key={refund.id} className="rounded-lg border border-border/60 px-3 py-2">
                    <p className="font-medium tabular-nums">
                      {formatAdminMoney(refund.amountCents)}
                    </p>
                    <p className="text-xs text-muted-foreground">{refund.createdAt}</p>
                    {refund.creditNoteNumber ? (
                      <p className="font-mono text-xs">{refund.creditNoteNumber}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="rounded-xl border border-border/70 bg-card p-4 sm:p-5">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Payment
            </p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Method</dt>
                <dd className="text-right font-medium">{order.paymentMethodLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <PaymentStatusBadge status={order.paymentStatus} />
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Gateway</dt>
                <dd className="text-right text-muted-foreground">Not connected</dd>
              </div>
            </dl>
          </section>

          {order.shippingAddress ? (
            <section className="rounded-xl border border-border/70 bg-card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="size-4 text-accent" aria-hidden />
                  <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                    Ship to
                  </p>
                </div>
                <AdminCopyButton
                  value={formatAddressMultiline({
                    firstName: order.shippingAddress.firstName,
                    lastName: order.shippingAddress.lastName,
                    phone: order.shippingAddress.phone,
                    addressLine1: order.shippingAddress.addressLine1,
                    addressLine2: order.shippingAddress.addressLine2 ?? undefined,
                    city: order.shippingAddress.city,
                    state: order.shippingAddress.state,
                    postalCode: order.shippingAddress.postalCode,
                    country: order.shippingAddress.country,
                  }).join(", ")}
                  label="Address"
                />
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
              <p className="mt-2 text-xs text-muted-foreground">
                State: {order.shippingAddress.state}
              </p>
            </section>
          ) : (
            <p className="text-xs text-muted-foreground">No shipping address on file.</p>
          )}
        </aside>
      </div>
    </div>
  );
}