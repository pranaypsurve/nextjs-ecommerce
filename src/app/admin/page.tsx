import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  IndianRupee,
  PackageCheck,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { getAdminDashboardStats } from "@/features/admin/repositories/stats";
import { formatAdminMoney } from "@/lib/money/admin-display";
import { cn } from "@/lib/utils";

const statusLabel: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  RETURN_REQUESTED: "Return req.",
  REFUNDED: "Refunded",
  CANCELLED: "Cancelled",
};

const statusTone: Record<string, string> = {
  PENDING: "bg-secondary text-foreground",
  CONFIRMED: "bg-accent/15 text-foreground",
  PACKED: "bg-accent/10 text-foreground",
  SHIPPED: "bg-accent/15 text-foreground",
  DELIVERED: "bg-success/15 text-success",
  RETURN_REQUESTED: "bg-sale/10 text-sale",
  REFUNDED: "bg-violet-100 text-violet-900",
  CANCELLED: "bg-sale/10 text-sale",
};

export default function AdminDashboardPage() {
  return (
    <AdminAsyncBoundary>
      <AdminDashboardPageContent />
    </AdminAsyncBoundary>
  );
}

async function AdminDashboardPageContent() {
  const stats = await getAdminDashboardStats();

  const kpis = [
    {
      title: "Revenue",
      value: formatAdminMoney(stats.revenueMinor),
      hint: `${formatAdminMoney(stats.revenue7dMinor)} in the last 7 days`,
      icon: IndianRupee,
      href: "/admin/orders",
    },
    {
      title: "Orders · 7 days",
      value: String(stats.orders7d),
      hint: `${stats.ordersOpen} open right now`,
      icon: ShoppingBag,
      href: "/admin/orders",
    },
    {
      title: "Average order",
      value: formatAdminMoney(stats.averageOrderMinor),
      hint: "Confirmed through delivered",
      icon: TrendingUp,
      href: "/admin/orders",
    },
    {
      title: "Customers",
      value: String(stats.customersCount),
      hint: `${stats.productsCount} active products`,
      icon: Users,
      href: "/admin/customers",
    },
  ] as const;

  const attention = [
    {
      title: "Ready to fulfil",
      count: stats.ordersToFulfil,
      detail: "Confirmed / packed, awaiting shipment",
      href: "/admin/orders?status=CONFIRMED",
      icon: PackageCheck,
    },
    {
      title: "Pending orders",
      count: stats.ordersPending,
      detail: "Placed, not yet paid",
      href: "/admin/orders?status=PENDING",
      icon: Clock,
    },
    {
      title: "Low stock",
      count: stats.lowStock,
      detail: "Variants nearly sold out",
      href: "/admin/inventory",
      icon: Boxes,
    },
    {
      title: "Out of stock",
      count: stats.outOfStock,
      detail: "Variants unavailable to buy",
      href: "/admin/inventory",
      icon: AlertTriangle,
    },
  ] as const;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 lg:gap-8">
      <AdminPageHeader
        title="Dashboard"
        description="Sales performance and the things that need your attention today."
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/orders">View orders</Link>
            </Button>
            <Button asChild size="sm" className="gap-2">
              <Link href="/admin/products/create">
                <Plus className="size-4" aria-hidden />
                New product
              </Link>
            </Button>
          </>
        }
      />

      <section aria-label="Key metrics">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <Link
              key={kpi.title}
              href={kpi.href}
              className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="h-full border-border shadow-sm transition-all group-hover:border-accent/40 group-hover:shadow-md">
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {kpi.title}
                  </CardTitle>
                  <span className="rounded-lg bg-secondary p-2">
                    <kpi.icon className="size-4 text-accent" aria-hidden />
                  </span>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl">
                    {kpi.value}
                  </p>
                  <CardDescription className="mt-1">{kpi.hint}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="Needs attention">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Needs attention
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {attention.map((item) => {
            const clear = item.count === 0;
            return (
              <Link
                key={item.title}
                href={item.href}
                className={cn(
                  "flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm transition-colors hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  clear ? "border-border" : "border-accent/40",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full",
                    clear ? "bg-success/10 text-success" : "bg-accent/15 text-accent",
                  )}
                >
                  {clear ? (
                    <CheckCircle2 className="size-5" aria-hidden />
                  ) : (
                    <item.icon className="size-5" aria-hidden />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="flex items-baseline gap-2">
                    <span className="text-xl font-semibold tabular-nums">
                      {item.count}
                    </span>
                    <span className="truncate text-sm font-medium">{item.title}</span>
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {clear ? "All clear" : item.detail}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">Recent orders</CardTitle>
              <CardDescription>Latest customer purchases</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/orders">
                View all
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {stats.recentOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No orders yet. They&apos;ll show up here as customers check out.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {stats.recentOrders.map((order) => (
                  <li
                    key={order.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {order.orderNumber}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {order.customerName} · {order.placedAt}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-medium",
                          statusTone[order.status],
                        )}
                      >
                        {statusLabel[order.status]}
                      </span>
                      <span className="w-20 text-right text-sm font-medium tabular-nums">
                        {formatAdminMoney(order.totalCents)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">Stock alerts</CardTitle>
              <CardDescription>Lowest inventory first</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/inventory">
                Manage
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {stats.lowStockItems.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Inventory looks healthy — nothing is running low.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {stats.lowStockItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${item.productId}/edit`}
                        className="block truncate text-sm font-medium hover:underline"
                      >
                        {item.productName}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.variantLabel} · {item.sku}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums",
                        item.stock === 0
                          ? "bg-sale/10 text-sale"
                          : "bg-accent/15 text-foreground",
                      )}
                    >
                      {item.stock === 0 ? "Out of stock" : `${item.stock} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
