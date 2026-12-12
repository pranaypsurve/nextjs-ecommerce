"use server";

import { isRedirectError } from "next/dist/client/components/redirect-error";
import { redirect } from "next/navigation";

import { saveUserAddressFromCheckout } from "@/features/account/repositories/addresses";
import { clearCart, getCartItems } from "@/features/cart/repositories/cart";
import { resolveCheckoutAddress } from "@/features/checkout/lib/resolve-checkout-address";
import { assertCsrfToken } from "@/lib/csrf";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { parseCheckoutPaymentMethod } from "@/features/admin/lib/order-display";
import { calculateShippingMinor } from "@/lib/commerce/shipping";
import { STORE_CURRENCY } from "@/lib/money/constants";
import { sendOrderConfirmationEmail } from "@/lib/email/order-mail";
import { generateUniqueOrderNumber } from "@/lib/orders/order-number";
import {
  checkServerRateLimit,
  rateLimitErrorMessage,
} from "@/lib/rate-limit/enforce";

export type CheckoutActionState = { error?: string };

export async function placeOrderAction(
  _prev: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  try {
    const checkoutLimit = await checkServerRateLimit("checkout:place", {
      limit: 10,
      windowMs: 60_000,
    });
    if (!checkoutLimit.success) {
      return { error: rateLimitErrorMessage(checkoutLimit.retryAfterSeconds) };
    }

    await assertCsrfToken(formData.get("csrf")?.toString());
    const user = await getCurrentUser();

    const resolved = await resolveCheckoutAddress(user?.id ?? null, formData);
    if (!resolved.success) {
      return { error: resolved.error };
    }
    const address = resolved.data;

    const lines = await getCartItems();
    if (lines.length === 0) {
      return { error: "Your bag is empty" };
    }

    const totalCents = lines.reduce(
      (sum, line) => sum + line.priceCents * line.quantity,
      0,
    );
    const shippingCents = calculateShippingMinor(totalCents);
    const grandTotal = totalCents + shippingCents;
    const paymentMethod = parseCheckoutPaymentMethod(
      formData.get("paymentMethod")?.toString(),
    );

    const saveToAddressBook =
      user != null &&
      formData.get("saveAddress") === "on" &&
      (formData.get("savedAddressId")?.toString().trim() === "new" ||
        !formData.get("savedAddressId")?.toString().trim());

    let orderId = "";
    let orderNumber = "";

    await prisma.$transaction(async (tx) => {
      for (const line of lines) {
        const updated = await tx.productVariant.updateMany({
          where: {
            id: line.variantId,
            stock: { gte: line.quantity },
          },
          data: { stock: { decrement: line.quantity } },
        });
        if (updated.count === 0) {
          throw new Error("INSUFFICIENT_STOCK");
        }
      }

      orderNumber = await generateUniqueOrderNumber(tx);

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: user?.id ?? null,
          email: address.email,
          status: paymentMethod === "COD" ? "PENDING" : "CONFIRMED",
          paymentStatus: paymentMethod === "COD" ? "PENDING" : "CAPTURED",
          paymentMethod,
          gatewayPaymentId:
            paymentMethod === "ONLINE_DEMO"
              ? `demo_${orderNumber}`
              : null,
          subtotalCents: totalCents,
          shippingCents,
          totalCents: grandTotal,
          currencyCode: STORE_CURRENCY,
          itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
          items: {
            create: lines.map((line) => ({
              productId: line.productId,
              variantId: line.variantId,
              sku: `${line.productId}-${line.variantId}`,
              productName: line.name,
              unitPriceCents: line.priceCents,
              quantity: line.quantity,
              variantLabel: `${line.color} / ${line.size}`,
            })),
          },
          shippingAddress: {
            create: {
              firstName: address.firstName,
              lastName: address.lastName,
              phone: address.phone,
              addressLine1: address.addressLine1,
              addressLine2: address.addressLine2?.trim() || null,
              city: address.city,
              state: address.state,
              postalCode: address.postalCode,
              country: address.country,
            },
          },
        },
        select: { id: true },
      });
      orderId = order.id;
    });

    if (user && saveToAddressBook) {
      await saveUserAddressFromCheckout(user.id, address, {
        label: formData.get("addressLabel")?.toString(),
        setDefaultShipping: formData.get("setDefaultShipping") === "on",
      });
    }

    await clearCart();

    void sendOrderConfirmationEmail(orderId).catch(() => {});

    if (user) {
      redirect(`/account/orders/${orderId}`);
    }
    redirect(
      `/checkout/complete?order=${encodeURIComponent(orderNumber)}`,
    );
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    return { error: "Unable to place order. Check stock and try again." };
  }
}