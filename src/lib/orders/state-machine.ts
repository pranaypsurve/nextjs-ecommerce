import type { OrderStatus } from "@prisma/client";

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "RETURN_REQUESTED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: ["REFUNDED", "DELIVERED"],
  CANCELLED: [],
  REFUNDED: [],
};

export function validateOrderTransition(
  current: OrderStatus,
  next: OrderStatus,
): boolean {
  if (current === next) {
    return true;
  }
  return ALLOWED_ORDER_TRANSITIONS[current].includes(next);
}

export function getAllowedNextStatuses(current: OrderStatus): OrderStatus[] {
  return ALLOWED_ORDER_TRANSITIONS[current];
}

export function assertOrderTransition(
  current: OrderStatus,
  next: OrderStatus,
): void {
  if (!validateOrderTransition(current, next)) {
    throw new Error(
      `Invalid order status transition from ${current} to ${next}`,
    );
  }
}