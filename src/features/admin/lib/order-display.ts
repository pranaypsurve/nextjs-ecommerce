import type {
  OrderPaymentMethod,
  OrderPaymentStatus,
  OrderStatus,
} from "@prisma/client";

export type PaymentDisplayStatus =
  | "pending"
  | "captured"
  | "partial_refund"
  | "failed"
  | "refunded"
  | "cod";

export function orderPaymentDisplayStatus(
  paymentStatus: OrderPaymentStatus,
  paymentMethod: OrderPaymentMethod,
  orderStatus: OrderStatus,
): PaymentDisplayStatus {
  if (paymentStatus === "REFUNDED") {
    return "refunded";
  }
  if (paymentStatus === "PARTIALLY_REFUNDED") {
    return "partial_refund";
  }
  if (paymentStatus === "FAILED" || orderStatus === "CANCELLED") {
    return paymentMethod === "COD" ? "cod" : "failed";
  }
  if (paymentStatus === "CAPTURED") {
    return paymentMethod === "COD" ? "cod" : "captured";
  }
  return paymentMethod === "COD" ? "cod" : "pending";
}

export function formatPaymentMethod(method: OrderPaymentMethod): string {
  switch (method) {
    case "COD":
      return "Cash on delivery (COD)";
    case "ONLINE_DEMO":
      return "Online — demo checkout (no live gateway)";
    default:
      return method;
  }
}

export function paymentStatusLabel(status: PaymentDisplayStatus): string {
  switch (status) {
    case "pending":
      return "Payment pending";
    case "captured":
      return "Paid (demo capture)";
    case "partial_refund":
      return "Partially refunded";
    case "cod":
      return "COD — collect on delivery";
    case "failed":
      return "Cancelled / not collected";
    case "refunded":
      return "Refunded";
    default:
      return status;
  }
}

export function parseCheckoutPaymentMethod(
  raw: string | null | undefined,
): OrderPaymentMethod {
  return raw === "COD" ? "COD" : "ONLINE_DEMO";
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  RETURN_REQUESTED: "Return requested",
  REFUNDED: "Refunded",
  CANCELLED: "Cancelled",
};