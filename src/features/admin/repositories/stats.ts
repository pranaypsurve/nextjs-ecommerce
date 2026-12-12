import type { OrderStatus } from "@prisma/client";
import { connection } from "next/server";

import { formatUserFullName } from "@/lib/auth/user-display";
import { prisma } from "@/lib/db/prisma";
import { formatStoreDateTime } from "@/lib/format-date";

export const LOW_STOCK_THRESHOLD = 5;

const REVENUE_STATUSES: OrderStatus[] = [
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
];

export async function getAdminDashboardStats() {
  await connection();
  const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    statusGroups,
    revenueAll,
    revenue7d,
    orders7d,
    productsCount,
    customersCount,
    variantStocks,
    lowStockRows,
    recentOrders,
  ] = await Promise.all([
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.aggregate({
      where: { status: { in: REVENUE_STATUSES } },
      _sum: { totalCents: true },
      _count: { _all: true },
    }),
    prisma.order.aggregate({
      where: { status: { in: REVENUE_STATUSES }, placedAt: { gte: since7d } },
      _sum: { totalCents: true },
    }),
    prisma.order.count({ where: { placedAt: { gte: since7d } } }),
    prisma.product.count({ where: { deletedAt: null, status: "ACTIVE" } }),
    prisma.user.count({ where: { deletedAt: null, role: "CUSTOMER" } }),
    prisma.productVariant.findMany({
      where: { product: { deletedAt: null } },
      select: { stock: true },
    }),
    prisma.productVariant.findMany({
      where: {
        product: { deletedAt: null },
        manageInventory: true,
        stock: { lte: LOW_STOCK_THRESHOLD },
      },
      orderBy: { stock: "asc" },
      take: 6,
      select: {
        id: true,
        sku: true,
        title: true,
        stock: true,
        product: { select: { id: true, name: true } },
      },
    }),
    prisma.order.findMany({
      orderBy: { placedAt: "desc" },
      take: 6,
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
    }),
  ]);

  const countByStatus = Object.fromEntries(
    statusGroups.map((g) => [g.status, g._count._all]),
  ) as Partial<Record<OrderStatus, number>>;

  const pending = countByStatus.PENDING ?? 0;
  const confirmed =
    (countByStatus.CONFIRMED ?? 0) + (countByStatus.PACKED ?? 0);
  const lowStock = variantStocks.filter(
    (v) => v.stock > 0 && v.stock <= LOW_STOCK_THRESHOLD,
  ).length;
  const outOfStock = variantStocks.filter((v) => v.stock === 0).length;

  const revenueMinor = revenueAll._sum.totalCents ?? 0;
  const revenueOrders = revenueAll._count._all;

  return {
    revenueMinor,
    revenue7dMinor: revenue7d._sum.totalCents ?? 0,
    orders7d,
    averageOrderMinor: revenueOrders > 0 ? Math.round(revenueMinor / revenueOrders) : 0,
    ordersOpen: pending + confirmed,
    ordersToFulfil: confirmed,
    ordersPending: pending,
    productsCount,
    customersCount,
    lowStock,
    outOfStock,
    lowStockItems: lowStockRows.map((row) => ({
      id: row.id,
      productId: row.product.id,
      productName: row.product.name,
      variantLabel: row.title,
      sku: row.sku,
      stock: row.stock,
    })),
    recentOrders: recentOrders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.user
        ? formatUserFullName(order.user)
        : order.email.split("@")[0]!,
      totalCents: order.totalCents,
      status: order.status,
      placedAt: formatStoreDateTime(order.placedAt),
    })),
  };
}
