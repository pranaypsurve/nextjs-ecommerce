import Link from "next/link";
import { connection } from "next/server";
import { ChevronRight, Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AccountPageHeader } from "@/features/account/components/account-page-header";
import { AccountOrderStatusBadge } from "@/features/account/components/order-status-badge";
import { listMyOrders } from "@/features/account/repositories/orders";

export async function OrdersPageContent() {
  await connection();
  const orders = await listMyOrders();

  return (
    <>
      <AccountPageHeader
        title="My orders"
        description="Track purchases and open order details."
      />

      <div className="mt-8">
        {orders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <Package className="size-10 text-muted-foreground" aria-hidden />
              <div className="space-y-1">
                <p className="font-medium">No orders yet</p>
                <p className="text-sm text-muted-foreground">
                  When you place an order, it will show up here with status
                  updates.
                </p>
              </div>
              <Button asChild variant="secondary">
                <Link href="/products">Browse products</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-3">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/account/orders/${order.id}`}
                  className="group block rounded-xl border border-border bg-card transition-colors hover:border-foreground/20 hover:bg-secondary/30"
                >
                  <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
                    <div className="flex size-11 items-center justify-center rounded-lg bg-secondary">
                      <Package className="size-5 text-muted-foreground" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{order.orderNumber}</p>
                        <AccountOrderStatusBadge status={order.status} />
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Placed {order.placedAt}
                      </p>
                      <p className="mt-0.5 text-sm">
                        {order.itemCount} item{order.itemCount === 1 ? "" : "s"}{" "}
                        · {order.total}
                      </p>
                    </div>
                    <ChevronRight
                      className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}