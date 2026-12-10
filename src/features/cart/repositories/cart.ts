import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";

import type { CartLineItem } from "@/features/cart/types";
import { primaryProductImage } from "@/features/products/lib/product-image";
import { GUEST_CART_COOKIE } from "@/lib/auth/constants";
import { destroySession, getCurrentUser } from "@/lib/auth/session";
import { resolveVariantStorePrice } from "@/lib/money/variant-prices";
import { prisma } from "@/lib/db/prisma";
import { isValidGuestCartToken, isValidUuid } from "@/lib/validation/ids";

function newGuestToken(): string {
  return randomBytes(24).toString("hex");
}

function isUuidDataError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    (error.code === "P2023" ||
      (typeof error.message === "string" &&
        error.message.includes("Error creating UUID")))
  );
}

async function ensureGuestToken(
  jar: Awaited<ReturnType<typeof cookies>>,
): Promise<string> {
  const existing = jar.get(GUEST_CART_COOKIE)?.value;
  if (existing && isValidGuestCartToken(existing)) {
    return existing;
  }

  if (existing) {
    jar.delete(GUEST_CART_COOKIE);
    await prisma.cart.deleteMany({ where: { guestToken: existing } }).catch(() => {});
  }

  const guestToken = newGuestToken();
  jar.set(GUEST_CART_COOKIE, guestToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return guestToken;
}

async function upsertGuestCart(
  guestToken: string,
): Promise<{ id: string }> {
  try {
    return await prisma.cart.upsert({
      where: { guestToken },
      update: {},
      create: { guestToken },
    });
  } catch (error) {
    if (!isUuidDataError(error)) {
      throw error;
    }
    await prisma.cart.deleteMany({ where: { guestToken } }).catch(() => {});
    return prisma.cart.upsert({
      where: { guestToken },
      update: {},
      create: { guestToken },
    });
  }
}

async function getOrCreateCartId(): Promise<string> {
  let user = await getCurrentUser();
  if (user && !isValidUuid(user.id)) {
    await destroySession();
    user = null;
  }

  if (user) {
    try {
      const cart = await prisma.cart.upsert({
        where: { userId: user.id },
        update: {},
        create: { userId: user.id },
      });
      return cart.id;
    } catch (error) {
      if (!isUuidDataError(error)) {
        throw error;
      }
      await prisma.cart.deleteMany({ where: { userId: user.id } }).catch(() => {});
      const cart = await prisma.cart.upsert({
        where: { userId: user.id },
        update: {},
        create: { userId: user.id },
      });
      return cart.id;
    }
  }

  const jar = await cookies();
  const guestToken = await ensureGuestToken(jar);
  const cart = await upsertGuestCart(guestToken);
  return cart.id;
}

function mapLineItem(
  item: Awaited<ReturnType<typeof fetchCartItems>>[number],
): CartLineItem {
  return {
    id: item.id,
    productId: item.variant.productId,
    slug: item.productSlug,
    name: item.productName,
    image: item.imageUrl,
    priceCents: item.unitPriceCents,
    quantity: item.quantity,
    variantId: item.variantId,
    size: item.size,
    color: item.color,
  };
}

async function fetchCartItems(cartId: string) {
  return prisma.cartItem.findMany({
    where: { cartId },
    include: { variant: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function getCartItems(): Promise<CartLineItem[]> {
  const cartId = await getOrCreateCartId();
  const items = await fetchCartItems(cartId);
  return items.map(mapLineItem);
}

export async function addCartItem(input: {
  variantId: string;
  quantity: number;
}): Promise<void> {
  if (!isValidUuid(input.variantId)) {
    throw new Error("VARIANT_UNAVAILABLE");
  }

  const cartId = await getOrCreateCartId();
  const variant = await prisma.productVariant.findUnique({
    where: { id: input.variantId },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
        },
      },
    },
  });

  if (!variant || variant.stock < input.quantity) {
    throw new Error("VARIANT_UNAVAILABLE");
  }

  const imageUrl = primaryProductImage(
    variant.product.images.map((image) => image.url),
  );

  const { amountMinor } = await resolveVariantStorePrice(input.variantId);

  await prisma.cartItem.upsert({
    where: {
      cartId_variantId: { cartId, variantId: input.variantId },
    },
    update: {
      quantity: { increment: input.quantity },
    },
    create: {
      cartId,
      variantId: input.variantId,
      quantity: input.quantity,
      unitPriceCents: amountMinor,
      productName: variant.product.name,
      productSlug: variant.product.slug,
      imageUrl,
      size: variant.size,
      color: variant.color,
    },
  });
}

export async function updateCartItemQuantity(
  lineItemId: string,
  quantity: number,
): Promise<void> {
  const cartId = await getOrCreateCartId();
  if (quantity <= 0) {
    await prisma.cartItem.deleteMany({ where: { id: lineItemId, cartId } });
    return;
  }

  const line = await prisma.cartItem.findFirst({
    where: { id: lineItemId, cartId },
    include: { variant: true },
  });
  if (!line) {
    throw new Error("CART_LINE_NOT_FOUND");
  }
  if (line.variant.stock < quantity) {
    throw new Error("INSUFFICIENT_STOCK");
  }

  await prisma.cartItem.update({
    where: { id: lineItemId },
    data: { quantity },
  });
}

export async function removeCartItem(lineItemId: string): Promise<void> {
  const cartId = await getOrCreateCartId();
  await prisma.cartItem.deleteMany({ where: { id: lineItemId, cartId } });
}

export async function clearCart(): Promise<void> {
  const cartId = await getOrCreateCartId();
  await prisma.cartItem.deleteMany({ where: { cartId } });
}