import { Check, Circle, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { OrderStatus } from "@prisma/client";

const FLOW: Array<{ status: OrderStatus; label: string }> = [
  { status: "PENDING", label: "Processing" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "SHIPPED", label: "Shipped" },
  { status: "DELIVERED", label: "Delivered" },
];

const STATUS_RANK: Record<OrderStatus, number> = {
  PENDING: 1,
  CONFIRMED: 2,
  PACKED: 2,
  SHIPPED: 3,
  DELIVERED: 4,
  RETURN_REQUESTED: 4,
  REFUNDED: 4,
  CANCELLED: 0,
};

type OrderStatusTimelineProps = {
  status: OrderStatus;
  placedAt: string;
};

export function OrderStatusTimeline({
  status,
  placedAt,
}: OrderStatusTimelineProps) {
  if (status === "CANCELLED") {
    return (
      <div className="rounded-xl border border-sale/25 bg-sale/5 px-4 py-4 sm:px-5">
        <div className="flex gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sale/15 text-sale">
            <X className="size-4" aria-hidden />
          </div>
          <div>
            <p className="font-medium text-foreground">Order cancelled</p>
            <p className="mt-1 text-sm text-muted-foreground">
              This order will not be fulfilled. If you were charged, refunds
              follow your payment method&apos;s timeline.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">Placed {placedAt}</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "REFUNDED" || status === "RETURN_REQUESTED") {
    return (
      <div className="rounded-xl border border-violet-200/60 bg-violet-50/50 px-4 py-4 dark:border-violet-900/40 dark:bg-violet-950/20 sm:px-5">
        <p className="font-medium text-foreground">
          {status === "REFUNDED" ? "Refund completed" : "Return in progress"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Placed {placedAt}</p>
      </div>
    );
  }

  const currentRank = STATUS_RANK[status];

  return (
    <ol className="grid gap-4 sm:grid-cols-4 sm:gap-2">
      {FLOW.map((step, index) => {
        const stepRank = STATUS_RANK[step.status];
        const complete = currentRank >= stepRank;
        const active =
          status === step.status ||
          (status === "PACKED" && step.status === "CONFIRMED");

        return (
          <li
            key={step.status}
            className={cn(
              "relative flex gap-3 rounded-lg border px-4 py-3 sm:flex-col sm:items-center sm:text-center",
              complete
                ? "border-accent/30 bg-accent/5"
                : "border-border/60 bg-muted/20",
              active && "ring-1 ring-accent/40",
            )}
          >
            {index < FLOW.length - 1 ? (
              <span
                className="absolute -right-2 top-1/2 hidden h-px w-4 -translate-y-1/2 bg-border sm:block"
                aria-hidden
              />
            ) : null}
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full border sm:mx-auto",
                complete
                  ? "border-accent/40 bg-background text-accent"
                  : "border-border bg-background text-muted-foreground",
              )}
            >
              {complete ? (
                <Check className="size-4" aria-hidden />
              ) : (
                <Circle className="size-3" aria-hidden />
              )}
            </span>
            <div className="min-w-0 sm:pt-1">
              <p
                className={cn(
                  "text-sm font-medium",
                  complete ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {step.label}
              </p>
              {active ? (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Current step
                </p>
              ) : complete ? (
                <p className="mt-0.5 text-xs text-muted-foreground">Complete</p>
              ) : (
                <p className="mt-0.5 text-xs text-muted-foreground">Upcoming</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}