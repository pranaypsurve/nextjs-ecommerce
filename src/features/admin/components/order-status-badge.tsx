import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/features/admin/types";

const labels: Record<OrderStatus, string> = {
  pending: "Pending",
  paid: "Paid",
  fulfilled: "Fulfilled",
  cancelled: "Cancelled",
};

const variants: Record<
  OrderStatus,
  "secondary" | "success" | "sale" | "outline"
> = {
  pending: "secondary",
  paid: "outline",
  fulfilled: "success",
  cancelled: "sale",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}