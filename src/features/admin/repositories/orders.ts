import type { OrderStatus as DbOrderStatus, Prisma } from "@prisma/client";

import {
  formatPaymentMethod,
  orderPaymentDisplayStatus,
} from "@/features/admin/lib/order-display";
import type { OrderStatus } from "@/features/admin/types";
import { formatUserFullName } from "@/lib/auth/user-display";
import { prisma } from "@/lib/db/prisma";
import { formatStoreDateTime, STORE_DISPLAY_TIMEZONE } from "@/lib/format-date";
import { getAllowedNextStatuses } from "@/lib/orders/state-machine";

function mapStatus(status: DbOrderStatus): OrderStatus {
  return status.toLowerCase() as OrderStatus;
}

export const ORDER_STATUS_FILTERS = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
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
  const counts = Object.fromEntries(
    ORDER_STATUS_FILTERS.map((key) => [key, 0]),
  ) as Record<OrderStatusFilter, number>;
  for (const group of groups) {
    const key = group.status as OrderStatusFilter;
    if (key in counts) {
      counts[key] = group._count._all;
    }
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
  user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
  items: {
    orderBy: { createdAt: "asc" as const },
    include: {
      variant: {
        select: {
          product: {
            select: {
              slug: true,
              images: {
                orderBy: { sortOrder: "asc" },
                take: 1,
                select: { url: true },
              },
            },
          },
        },
      },
    },
  },
  shippingAddress: true,
  refunds: { orderBy: { createdAt: "desc" as const } },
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

  const lineSubtotal = row.items.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0,
  );
  const subtotalCents = row.subtotalCents ?? lineSubtotal;
  const shippingCents =
    row.subtotalCents != null
      ? row.shippingCents
      : Math.max(0, row.totalCents - lineSubtotal);

  const customerOrderCount = row.userId
    ? await prisma.order.count({ where: { userId: row.userId } })
    : 0;

  const phone =
    row.shippingAddress?.phone ?? row.user?.phone ?? null;

  const allowedNextStatuses = getAllowedNextStatuses(row.status);

  return {
    id: row.id,
    orderNumber: row.orderNumber,
    isGuest: row.userId == null,
    userId: row.userId,
    customerName: row.user
      ? formatUserFullName(row.user)
      : row.shippingAddress
        ? `${row.shippingAddress.firstName} ${row.shippingAddress.lastName}`.trim()
        : row.email.split("@")[0],
    email: row.email,
    phone,
    customerOrderCount,
    subtotalCents,
    shippingCents,
    totalCents: row.totalCents,
    currencyCode: row.currencyCode,
    paymentMethod: row.paymentMethod,
    paymentMethodLabel: formatPaymentMethod(row.paymentMethod),
    paymentStatus: orderPaymentDisplayStatus(
      row.paymentStatus,
      row.paymentMethod,
      row.status,
    ),
    paymentStatusRaw: row.paymentStatus,
    status: mapStatus(row.status),
    statusRaw: row.status,
    allowedNextStatuses,
    courierName: row.courierName,
    trackingNumber: row.trackingNumber,
    trackingUrl: row.trackingUrl,
    refunds: row.refunds.map((r) => ({
      id: r.id,
      amountCents: r.amountCents,
      reason: r.reason,
      creditNoteNumber: r.creditNoteNumber,
      createdAt: formatStoreDateTime(r.createdAt),
    })),
    placedAt: formatStoreDateTime(row.placedAt),
    placedAtLabel: `${formatStoreDateTime(row.placedAt)} IST`,
    timezoneLabel: STORE_DISPLAY_TIMEZONE,
    itemCount: row.itemCount,
    items: row.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      productSlug: item.variant?.product.slug ?? null,
      imageUrl: item.variant?.product.images[0]?.url ?? null,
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