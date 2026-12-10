import { Badge } from "@/components/ui/badge";
import type { OrderStatus as DbOrderStatus } from "@prisma/client";

const labels: Record<DbOrderStatus, string> = {
  PENDING: "Processing",
  PAID: "Shipped",
  FULFILLED: "Delivered",
  CANCELLED: "Cancelled",
};

const variants: Record<
  DbOrderStatus,
  "secondary" | "success" | "sale" | "outline"
> = {
  PENDING: "secondary",
  PAID: "outline",
  FULFILLED: "success",
  CANCELLED: "sale",
};

export function AccountOrderStatusBadge({
  status,
}: {
  status: DbOrderStatus;
}) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}