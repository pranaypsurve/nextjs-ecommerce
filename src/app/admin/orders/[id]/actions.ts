"use server";

import { revalidatePath } from "next/cache";
import type { FulfillmentStatus, OrderStatus, Prisma } from "@prisma/client";
import { z } from "zod";

import { formatUserFullName } from "@/lib/auth/user-display";
import { requireAdminOrSupport } from "@/lib/auth/staff";
import { prisma } from "@/lib/db/prisma";
import { nextCreditNoteNumber } from "@/lib/orders/credit-note";
import { processGatewayRefund } from "@/lib/orders/gateway-refund";
import { getRequestIpAddress } from "@/lib/orders/request-ip";
import {
  assertOrderTransition,
  validateOrderTransition,
} from "@/lib/orders/state-machine";
import { uuidSchema } from "@/lib/validation/ids";

export type ActionResult<T = undefined> =
  | { success: true; data?: T }
  | { success: false; error: string };

const orderStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "RETURN_REQUESTED",
  "REFUNDED",
  "CANCELLED",
]);

const updateOrderStatusSchema = z
  .object({
    orderId: uuidSchema,
    nextStatus: orderStatusSchema,
    reason: z.string().trim().max(2000).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.nextStatus === "CANCELLED" && (!val.reason || val.reason.length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Cancellation reason is required",
        path: ["reason"],
      });
    }
  });

const updateOrderShippingSchema = z.object({
  orderId: uuidSchema,
  courierName: z.string().trim().min(1).max(120),
  trackingNumber: z.string().trim().min(1).max(120),
  trackingUrl: z.union([z.string().url().max(500), z.literal("")]).optional(),
  markAsShipped: z.boolean().optional(),
});

const issueOrderRefundSchema = z.object({
  orderId: uuidSchema,
  amountPaise: z.number().int().positive(),
  reason: z.string().trim().min(2).max(2000),
});

function fulfillmentForStatus(status: OrderStatus): FulfillmentStatus | undefined {
  switch (status) {
    case "SHIPPED":
    case "DELIVERED":
      return "FULFILLED";
    case "PACKED":
      return "PARTIALLY_FULFILLED";
    default:
      return undefined;
  }
}

async function auditLog(
  tx: Prisma.TransactionClient,
  entry: {
    orderId: string;
    action: "STATUS_CHANGED" | "SHIPPING_UPDATED" | "REFUND_ISSUED" | "INVOICE_DOWNLOADED";
    actor: { id: string; name: string; role: "ADMIN" | "SUPPORT" };
    ipAddress: string | null;
    previousValue?: Prisma.InputJsonValue;
    newValue?: Prisma.InputJsonValue;
    reason?: string | null;
  },
) {
  await tx.orderAuditLog.create({
    data: {
      orderId: entry.orderId,
      action: entry.action,
      actorId: entry.actor.id,
      actorName: entry.actor.name,
      actorRole: entry.actor.role,
      ipAddress: entry.ipAddress,
      previousValue: entry.previousValue,
      newValue: entry.newValue,
      reason: entry.reason ?? null,
    },
  });
}

function actorFromUser(user: {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  role: "ADMIN" | "SUPPORT" | "CUSTOMER";
}): { id: string; name: string; role: "ADMIN" | "SUPPORT" } {
  const name = formatUserFullName(user) || user.email;
  const role: "ADMIN" | "SUPPORT" =
    user.role === "SUPPORT" ? "SUPPORT" : "ADMIN";
  return { id: user.id, name, role };
}

export async function updateOrderStatusAction(input: {
  orderId: string;
  nextStatus: OrderStatus;
  reason?: string;
}): Promise<ActionResult> {
  try {
    const user = await requireAdminOrSupport();
    const parsed = updateOrderStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
    }
    const { orderId, nextStatus, reason } = parsed.data;
    const ipAddress = await getRequestIpAddress();
    const actor = actorFromUser(user);

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, status: true },
    });
    if (!order) {
      return { success: false, error: "Order not found" };
    }

    try {
      assertOrderTransition(order.status, nextStatus);
    } catch {
      return {
        success: false,
        error: `Cannot change status from ${order.status} to ${nextStatus}`,
      };
    }

    const fulfillmentPatch = fulfillmentForStatus(nextStatus);
    const wasNotShipped = order.status !== "SHIPPED";

    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: orderId },
        data: {
          status: nextStatus,
          ...(nextStatus === "DELIVERED" ? { deliveredAt: new Date() } : {}),
          ...(nextStatus === "SHIPPED" ? { shippedAt: new Date() } : {}),
          ...(fulfillmentPatch ? { fulfillmentStatus: fulfillmentPatch } : {}),
        },
      });

      await auditLog(tx, {
        orderId,
        action: "STATUS_CHANGED",
        actor,
        ipAddress,
        previousValue: { status: order.status },
        newValue: { status: nextStatus },
        reason: reason ?? null,
      });
    });

    if (nextStatus === "SHIPPED" && wasNotShipped) {
      const { sendOrderFulfilledEmail } = await import("@/lib/email/order-mail");
      void sendOrderFulfilledEmail(orderId).catch(() => {});
    }

    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true };
  } catch {
    return { success: false, error: "Unable to update order status" };
  }
}

export async function updateOrderShippingAction(input: {
  orderId: string;
  courierName: string;
  trackingNumber: string;
  trackingUrl?: string;
  markAsShipped?: boolean;
}): Promise<ActionResult> {
  try {
    const user = await requireAdminOrSupport();
    const parsed = updateOrderShippingSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
    }
    const { orderId, courierName, trackingNumber, trackingUrl, markAsShipped } =
      parsed.data;
    const ipAddress = await getRequestIpAddress();
    const actor = actorFromUser(user);

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status: true,
        courierName: true,
        trackingNumber: true,
        trackingUrl: true,
      },
    });
    if (!order) {
      return { success: false, error: "Order not found" };
    }

    const previousShipping = {
      courierName: order.courierName,
      trackingNumber: order.trackingNumber,
      trackingUrl: order.trackingUrl,
    };
    const nextShipping = {
      courierName,
      trackingNumber,
      trackingUrl: trackingUrl?.trim() || null,
    };

    let nextStatus: OrderStatus | undefined;
    if (markAsShipped && validateOrderTransition(order.status, "SHIPPED")) {
      nextStatus = "SHIPPED";
    } else if (markAsShipped) {
      return {
        success: false,
        error: `Cannot mark as shipped from status ${order.status}`,
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: orderId },
        data: {
          ...nextShipping,
          ...(nextStatus === "SHIPPED"
            ? {
                status: "SHIPPED",
                shippedAt: new Date(),
                fulfillmentStatus: "FULFILLED",
              }
            : {}),
        },
      });

      await auditLog(tx, {
        orderId,
        action: "SHIPPING_UPDATED",
        actor,
        ipAddress,
        previousValue: previousShipping,
        newValue: {
          ...nextShipping,
          ...(nextStatus ? { status: nextStatus } : {}),
        },
      });
    });

    if (nextStatus === "SHIPPED") {
      const { sendOrderFulfilledEmail } = await import("@/lib/email/order-mail");
      void sendOrderFulfilledEmail(orderId).catch(() => {});
    }

    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true };
  } catch {
    return { success: false, error: "Unable to update shipping" };
  }
}

export async function issueOrderRefundAction(input: {
  orderId: string;
  amountPaise: number;
  reason: string;
}): Promise<ActionResult<{ refundId: string }>> {
  try {
    const user = await requireAdminOrSupport();
    const parsed = issueOrderRefundSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
    }
    const { orderId, amountPaise, reason } = parsed.data;
    const ipAddress = await getRequestIpAddress();
    const actor = actorFromUser(user);

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status: true,
        paymentStatus: true,
        totalCents: true,
        gatewayPaymentId: true,
        invoiceNumber: true,
        refunds: { select: { amountCents: true } },
      },
    });
    if (!order) {
      return { success: false, error: "Order not found" };
    }

    if (
      order.paymentStatus !== "CAPTURED" &&
      order.paymentStatus !== "PARTIALLY_REFUNDED"
    ) {
      return {
        success: false,
        error: "Refunds are only allowed for captured payments",
      };
    }

    const refundedSoFar = order.refunds.reduce((sum, r) => sum + r.amountCents, 0);
    const remaining = order.totalCents - refundedSoFar;
    if (amountPaise > remaining) {
      return {
        success: false,
        error: `Refund cannot exceed ${remaining} paise remaining on this order`,
      };
    }

    const { gatewayRefundId } = await processGatewayRefund({
      gatewayPaymentId: order.gatewayPaymentId,
      amountPaise,
    });

    const isFullRefund = amountPaise === remaining;
    const year = new Date().getFullYear();

    const refundId = await prisma.$transaction(async (tx) => {
      const creditNoteNumber =
        order.invoiceNumber != null
          ? await nextCreditNoteNumber(tx, year)
          : null;

      const refund = await tx.refund.create({
        data: {
          orderId,
          amountCents: amountPaise,
          reason,
          gatewayRefundId,
          creditNoteNumber,
          createdById: user.id,
        },
        select: { id: true },
      });

      await tx.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
          ...(isFullRefund ? { status: "REFUNDED" as OrderStatus } : {}),
        },
      });

      await auditLog(tx, {
        orderId,
        action: "REFUND_ISSUED",
        actor,
        ipAddress,
        previousValue: {
          paymentStatus: order.paymentStatus,
          refundedPaise: refundedSoFar,
        },
        newValue: {
          amountPaise,
          paymentStatus: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
          gatewayRefundId,
          creditNoteNumber,
        },
        reason,
      });

      return refund.id;
    });

    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true, data: { refundId } };
  } catch {
    return { success: false, error: "Unable to issue refund" };
  }
}

export async function logInvoiceDownloadAction(
  orderId: string,
): Promise<ActionResult> {
  try {
    const user = await requireAdminOrSupport();
    const parsed = uuidSchema.safeParse(orderId);
    if (!parsed.success) {
      return { success: false, error: "Invalid order id" };
    }
    const ipAddress = await getRequestIpAddress();
    const actor = actorFromUser(user);

    const exists = await prisma.order.findUnique({
      where: { id: parsed.data },
      select: { id: true },
    });
    if (!exists) {
      return { success: false, error: "Order not found" };
    }

    await prisma.orderAuditLog.create({
      data: {
        orderId: parsed.data,
        action: "INVOICE_DOWNLOADED",
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        ipAddress,
      },
    });

    return { success: true };
  } catch {
    return { success: false, error: "Unable to log invoice download" };
  }
}

/** Form-friendly wrapper for the detail page status select. */
export async function updateOrderStatusFormAction(formData: FormData): Promise<void> {
  const { assertCsrfToken } = await import("@/lib/csrf");
  await assertCsrfToken(formData.get("csrf")?.toString());
  await updateOrderStatusAction({
    orderId: formData.get("orderId")?.toString() ?? "",
    nextStatus: formData.get("status")?.toString() as OrderStatus,
    reason: formData.get("reason")?.toString(),
  });
}

export async function updateOrderShippingFormAction(formData: FormData): Promise<void> {
  const { assertCsrfToken } = await import("@/lib/csrf");
  await assertCsrfToken(formData.get("csrf")?.toString());
  await updateOrderShippingAction({
    orderId: formData.get("orderId")?.toString() ?? "",
    courierName: formData.get("courierName")?.toString() ?? "",
    trackingNumber: formData.get("trackingNumber")?.toString() ?? "",
    trackingUrl: formData.get("trackingUrl")?.toString(),
    markAsShipped: formData.get("markAsShipped") === "on",
  });
}