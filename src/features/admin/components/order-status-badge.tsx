import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS } from "@/features/admin/lib/order-display";
import type { OrderStatus } from "@/features/admin/types";

const labels: Record<OrderStatus, string> = {
  pending: ORDER_STATUS_LABELS.PENDING,
  confirmed: ORDER_STATUS_LABELS.CONFIRMED,
  packed: ORDER_STATUS_LABELS.PACKED,
  shipped: ORDER_STATUS_LABELS.SHIPPED,
  delivered: ORDER_STATUS_LABELS.DELIVERED,
  return_requested: ORDER_STATUS_LABELS.RETURN_REQUESTED,
  refunded: ORDER_STATUS_LABELS.REFUNDED,
  cancelled: ORDER_STATUS_LABELS.CANCELLED,
};

const variants: Record<
  OrderStatus,
  "secondary" | "success" | "sale" | "outline"
> = {
  pending: "secondary",
  confirmed: "outline",
  packed: "outline",
  shipped: "outline",
  delivered: "success",
  return_requested: "sale",
  refunded: "sale",
  cancelled: "sale",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}