import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS } from "@/features/admin/lib/order-display";
import type { OrderStatus as DbOrderStatus } from "@prisma/client";

const labels: Record<DbOrderStatus, string> = {
  PENDING: "Processing",
  CONFIRMED: ORDER_STATUS_LABELS.CONFIRMED,
  PACKED: ORDER_STATUS_LABELS.PACKED,
  SHIPPED: ORDER_STATUS_LABELS.SHIPPED,
  DELIVERED: ORDER_STATUS_LABELS.DELIVERED,
  RETURN_REQUESTED: ORDER_STATUS_LABELS.RETURN_REQUESTED,
  REFUNDED: ORDER_STATUS_LABELS.REFUNDED,
  CANCELLED: ORDER_STATUS_LABELS.CANCELLED,
};

const variants: Record<
  DbOrderStatus,
  "secondary" | "success" | "sale" | "outline"
> = {
  PENDING: "secondary",
  CONFIRMED: "outline",
  PACKED: "outline",
  SHIPPED: "outline",
  DELIVERED: "success",
  RETURN_REQUESTED: "sale",
  REFUNDED: "sale",
  CANCELLED: "sale",
};

export function AccountOrderStatusBadge({
  status,
}: {
  status: DbOrderStatus;
}) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}