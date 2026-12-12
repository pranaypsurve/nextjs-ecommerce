import type { OrderStatus as DbOrderStatus, Prisma } from "@prisma/client";

import type { OrderStatus } from "@/features/admin/types";
import { formatUserFullName } from "@/lib/auth/user-display";
import { prisma } from "@/lib/db/prisma";
import { formatStoreDateTime } from "@/lib/format-date";

function mapStatus(status: string): OrderStatus {
  switch (status) {
    case "PENDING":
      return "pending";
    case "PAID":
      return "paid";
    case "FULFILLED":
      return "fulfilled";
    case "CANCELLED":
      return "cancelled";
    default:
      return "pending";
  }
}

export const ORDER_STATUS_FILTERS = [
  "ALL",
  "PENDING",
  "PAID",
  "FULFILLED",
  "CANCELLED",
] as const;
export type OrderStatusFilter = (typeof ORDER_STATUS_FILTERS)[number];

export function parseOrderStatusFilter(raw: string | undefined): OrderStatusFilter {
  const upper = raw?.toUpperCase();
  return (ORDER_STATUS_FILTERS as readonly string[]).includes(upper ?? "")
    ? (upper as OrderStatusFilter)
    : "ALL";
}

export async function countAdminOrdersByStatus(): Promise<
  Record<OrderStatusFilter, number>
> {
  const groups = await prisma.order.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const counts: Record<OrderStatusFilter, number> = {
    ALL: 0,
    PENDING: 0,
    PAID: 0,
    FULFILLED: 0,
    CANCELLED: 0,
  };
  for (const group of groups) {
    counts[group.status] = group._count._all;
    counts.ALL += group._count._all;
  }
  return counts;
}

export async function listAdminOrders(
  opts: { status?: OrderStatusFilter; search?: string } = {},
) {
  const where: Prisma.OrderWhereInput = {};
  if (opts.status && opts.status !== "ALL") {
    where.status = opts.status as DbOrderStatus;
  }
  const term = opts.search?.trim();
  if (term) {
    where.OR = [
      { orderNumber: { contains: term, mode: "insensitive" } },
      { email: { contains: term, mode: "insensitive" } },
    ];
  }

  const rows = await prisma.order.findMany({
    where,
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
    },
    orderBy: { placedAt: "desc" },
  });

  return rows.map((row) => ({
    id: row.id,
    orderNumber: row.orderNumber,
    customerName: row.user
      ? formatUserFullName(row.user)
      : row.email.split("@")[0],
    email: row.email,
    totalCents: row.totalCents,
    status: mapStatus(row.status),
    placedAt: formatStoreDateTime(row.placedAt),
    itemCount: row.itemCount,
  }));
}

const adminOrderInclude = {
  user: { select: { firstName: true, lastName: true, email: true } },
  items: { orderBy: { createdAt: "asc" as const } },
  shippingAddress: true,
} satisfies Prisma.OrderInclude;

export type AdminOrderDetail = NonNullable<Awaited<ReturnType<typeof getAdminOrderById>>>;

export async function getAdminOrderById(orderId: string) {
  const row = await prisma.order.findUnique({
    where: { id: orderId },
    include: adminOrderInclude,
  });

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    orderNumber: row.orderNumber,
    customerName: row.user
      ? formatUserFullName(row.user)
      : row.email.split("@")[0],
    email: row.email,
    totalCents: row.totalCents,
    currencyCode: row.currencyCode,
    status: mapStatus(row.status),
    statusRaw: row.status,
    placedAt: formatStoreDateTime(row.placedAt),
    itemCount: row.itemCount,
    items: row.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      sku: item.sku,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
      lineTotalCents: item.unitPriceCents * item.quantity,
      variantLabel: item.variantLabel,
      productId: item.productId,
    })),
    shippingAddress: row.shippingAddress,
  };
}
