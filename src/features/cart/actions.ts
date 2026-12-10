"use server";

import type { CartLineItem } from "@/features/cart/types";
import {
  addCartItem,
  getCartItems,
  removeCartItem,
  updateCartItemQuantity,
} from "@/features/cart/repositories/cart";
import { assertCsrfToken } from "@/lib/csrf";
import {
  checkServerRateLimit,
  rateLimitErrorMessage,
} from "@/lib/rate-limit/enforce";

export async function fetchCartAction(): Promise<CartLineItem[]> {
  return getCartItems();
}

export type CartActionState = { error?: string; ok?: boolean };

async function assertCartMutateRateLimit(): Promise<CartActionState | null> {
  const cartLimit = await checkServerRateLimit("cart:mutate", {
    limit: 80,
    windowMs: 60_000,
  });
  if (!cartLimit.success) {
    return { error: rateLimitErrorMessage(cartLimit.retryAfterSeconds) };
  }
  return null;
}

export async function addToCartAction(formData: FormData): Promise<CartActionState> {
  try {
    const limited = await assertCartMutateRateLimit();
    if (limited) {
      return limited;
    }

    await assertCsrfToken(formData.get("csrf")?.toString());
    const variantId = formData.get("variantId")?.toString();
    const quantity = Number(formData.get("quantity") ?? 1);
    if (!variantId || quantity < 1) {
      return { error: "Invalid cart payload" };
    }
    await addCartItem({ variantId, quantity });
    return { ok: true };
  } catch {
    return { error: "Could not add to bag" };
  }
}

export async function updateCartQuantityAction(formData: FormData): Promise<CartActionState> {
  try {
    const limited = await assertCartMutateRateLimit();
    if (limited) {
      return limited;
    }

    await assertCsrfToken(formData.get("csrf")?.toString());
    const lineItemId = formData.get("lineItemId")?.toString();
    const quantity = Number(formData.get("quantity"));
    if (!lineItemId) {
      return { error: "Invalid line item" };
    }
    await updateCartItemQuantity(lineItemId, quantity);
    return { ok: true };
  } catch {
    return { error: "Could not update quantity" };
  }
}

export async function removeFromCartAction(formData: FormData): Promise<CartActionState> {
  try {
    const limited = await assertCartMutateRateLimit();
    if (limited) {
      return limited;
    }

    await assertCsrfToken(formData.get("csrf")?.toString());
    const lineItemId = formData.get("lineItemId")?.toString();
    if (!lineItemId) {
      return { error: "Invalid line item" };
    }
    await removeCartItem(lineItemId);
    return { ok: true };
  } catch {
    return { error: "Could not remove item" };
  }
}
