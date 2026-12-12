import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatStoreDate, formatStoreDateTime } from "@/lib/format-date";
import type { AddressFields } from "@/lib/addresses/types";
import { formatCurrency } from "@/lib/utils";

function mapOrder(order: {
  id: string;
  orderNumber: string;
  status:
    | "PENDING"
    | "CONFIRMED"
    | "PACKED"
    | "SHIPPED"
    | "DELIVERED"
    | "RETURN_REQUESTED"
    | "REFUNDED"
    | "CANCELLED";
  totalCents: number;
  placedAt: Date;
  itemCount: number;
  email: string;
  shippingAddress: {
    firstName: string;
    lastName: string;
    phone: string;
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  } | null;
  items: {
    productName: string;
    quantity: number;
    unitPriceCents: number;
    variantLabel: string | null;
    sku: string;
  }[];
}) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    email: order.email,
    total: formatCurrency(order.totalCents),
    totalCents: order.totalCents,
    placedAt: formatStoreDateTime(order.placedAt),
    placedDate: formatStoreDate(order.placedAt),
    placedTime: formatStoreDateTime(order.placedAt, {
      dateStyle: undefined,
      timeStyle: "short",
    }),
    itemCount: order.itemCount,
    items: order.items.map((item) => ({
      name: item.productName,
      quantity: item.quantity,
      unitPrice: formatCurrency(item.unitPriceCents),
      lineTotal: formatCurrency(item.unitPriceCents * item.quantity),
      variantLabel: item.variantLabel,
      sku: item.sku,
    })),
    shippingAddress: order.shippingAddress
      ? mapShippingAddress(order.shippingAddress)
      : null,
  };
}

function mapShippingAddress(row: {
  firstName: string;
  lastName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}): AddressFields {
  return {
    firstName: row.firstName,
    lastName: row.lastName,
    phone: row.phone,
    addressLine1: row.addressLine1,
    addressLine2: row.addressLine2 ?? undefined,
    city: row.city,
    state: row.state,
    postalCode: row.postalCode,
    country: row.country,
  };
}

export async function listMyOrders() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { placedAt: "desc" },
    include: { items: true, shippingAddress: true },
  });

  return orders.map(mapOrder);
}

export async function getMyOrder(orderId: string) {
  const user = await requireUser();

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: user.id },
    include: {
      items: { orderBy: { createdAt: "asc" } },
      shippingAddress: true,
    },
  });

  if (!order) {
    return null;
  }

  return mapOrder(order);
}