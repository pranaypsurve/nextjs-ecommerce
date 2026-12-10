import Link from "next/link";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { updateOrderStatusAction } from "@/features/admin/actions/catalog";
import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { AdminHelpCallout } from "@/features/admin/components/admin-help-callout";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableHost } from "@/features/admin/components/admin-table-host";
import { OrderStatusBadge } from "@/features/admin/components/order-status-badge";
import {
  countAdminOrdersByStatus,
  listAdminOrders,
  ORDER_STATUS_FILTERS,
  parseOrderStatusFilter,
  type OrderStatusFilter,
} from "@/features/admin/repositories/orders";
import { getCsrfToken } from "@/lib/csrf";
import { formatAdminMoney } from "@/lib/money/admin-display";
import { cn } from "@/lib/utils";

type AdminOrdersPageProps = {
  searchParams: Promise<{ status?: string; q?: string }>;
};

const TAB_LABELS: Record<OrderStatusFilter, string> = {
  ALL: "All",
  PENDING: "Pending",
  PAID: "Paid",
  FULFILLED: "Fulfilled",
  CANCELLED: "Cancelled",
};

function ordersHref(status: OrderStatusFilter, q: string): string {
  const params = new URLSearchParams();
  if (status !== "ALL") {
    params.set("status", status);
  }
  if (q) {
    params.set("q", q);
  }
  const qs = params.toString();
  return qs ? `/admin/orders?${qs}` : "/admin/orders";
}

export default function AdminOrdersPage({ searchParams }: AdminOrdersPageProps) {
  return (
    <AdminAsyncBoundary>
      <AdminOrdersPageContent searchParams={searchParams} />
    </AdminAsyncBoundary>
  );
}

async function AdminOrdersPageContent({ searchParams }: AdminOrdersPageProps) {
  const raw = await searchParams;
  const status = parseOrderStatusFilter(raw.status);
  const q = (raw.q ?? "").trim().slice(0, 80);

  const [orders, counts, csrf] = await Promise.all([
    listAdminOrders({ status, search: q }),
    countAdminOrdersByStatus(),
    getCsrfToken(),
  ]);

  return (
    <AdminPageFrame>
      <AdminPageHeader
        title="Orders"
        description="Review, search and fulfil customer purchases."
        help={
          <AdminHelpCallout title="Order status flow">
            <p>
              Typical flow: <strong>PENDING</strong> (placed) →{" "}
              <strong>PAID</strong> → <strong>FULFILLED</strong> (shipped).
              Use <strong>CANCELLED</strong> only when the order will not ship.
            </p>
          </AdminHelpCallout>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Order status" className="-mx-1 overflow-x-auto px-1 scrollbar-none">
          <ul className="flex w-max gap-1.5">
            {ORDER_STATUS_FILTERS.map((tab) => {
              const active = tab === status;
              return (
                <li key={tab}>
                  <Link
                    href={ordersHref(tab, q)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card hover:bg-secondary",
                    )}
                  >
                    {TAB_LABELS[tab]}
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-xs tabular-nums",
                        active ? "bg-primary-foreground/20" : "bg-secondary",
                      )}
                    >
                      {counts[tab]}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <form action="/admin/orders" method="get" className="flex gap-2" role="search">
          {status !== "ALL" ? <input type="hidden" name="status" value={status} /> : null}
          <label htmlFor="order-search" className="sr-only">
            Search orders by number or email
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              id="order-search"
              name="q"
              defaultValue={q}
              placeholder="Order # or email"
              className="h-9 w-full rounded-md border border-input bg-background pl-8 pr-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-64"
            />
          </div>
          <Button type="submit" size="sm" variant="secondary">
            Search
          </Button>
          {q ? (
            <Button asChild size="sm" variant="ghost">
              <Link href={ordersHref(status, "")}>Clear</Link>
            </Button>
          ) : null}
        </form>
      </div>

      <AdminTableHost>
        <AdminDataTable
          headers={["Order", "Customer", "Total", "Items", "Status", "Update"]}
          emptyMessage={
            q || status !== "ALL"
              ? "No orders match these filters."
              : "No orders yet."
          }
          columnHints={{
            Update:
              "Choose the next status and save. CSRF protection is applied automatically.",
          }}
        >
          {orders.map((order) => (
            <tr key={order.id} className="transition-colors hover:bg-muted/40">
              <td className="px-4 py-3">
                <p className="font-medium">{order.orderNumber}</p>
                <p className="text-xs text-muted-foreground">{order.placedAt}</p>
              </td>
              <td className="px-4 py-3">
                <p>{order.customerName}</p>
                <p className="text-xs text-muted-foreground">{order.email}</p>
              </td>
              <td className="px-4 py-3 tabular-nums">
                {formatAdminMoney(order.totalCents)}
              </td>
              <td className="px-4 py-3">{order.itemCount}</td>
              <td className="px-4 py-3">
                <OrderStatusBadge status={order.status} />
              </td>
              <td className="px-4 py-3">
                <form
                  action={updateOrderStatusAction}
                  className="flex min-w-[10rem] flex-wrap gap-2"
                >
                  <input type="hidden" name="csrf" value={csrf} />
                  <input type="hidden" name="orderId" value={order.id} />
                  <select
                    name="status"
                    defaultValue={order.status.toUpperCase()}
                    aria-label={`Update status for order ${order.orderNumber}`}
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                    <option value="FULFILLED">FULFILLED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                  <button
                    type="submit"
                    className="h-8 rounded-md bg-primary px-2 text-xs text-primary-foreground"
                  >
                    Save
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </AdminDataTable>
      </AdminTableHost>
    </AdminPageFrame>
  );
}
