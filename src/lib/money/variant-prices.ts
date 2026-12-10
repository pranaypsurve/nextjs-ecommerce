import type { Prisma, PrismaClient } from "@prisma/client";

import {
  STORE_CURRENCY,
  type SupportedCurrency,
} from "@/lib/money/constants";
import { prisma } from "@/lib/db/prisma";

type DbClient = PrismaClient | Prisma.TransactionClient;

export type VariantPriceRow = {
  currencyCode: string;
  amountMinor: number;
  compareAtMinor: number | null;
};

/** Legacy VariantPrice + Medusa PriceSet row (major units). */
export async function upsertVariantPriceFull(
  client: DbClient,
  variantId: string,
  currencyCode: SupportedCurrency,
  amountMinor: number,
  compareAtMinor?: number | null,
): Promise<void> {
  await upsertVariantPrice(
    client,
    variantId,
    currencyCode,
    amountMinor,
    compareAtMinor,
  );

  const code = currencyCode.toUpperCase();
  let link = await client.productVariantPriceSet.findUnique({
    where: { variantId },
  });
  if (!link) {
    const priceSet = await client.priceSet.create({ data: {} });
    link = await client.productVariantPriceSet.create({
      data: { variantId, priceSetId: priceSet.id },
    });
  }

  const amountMajor = amountMinor / 100;

  await client.price.updateMany({
    where: { priceSetId: link.priceSetId, currencyCode: code },
    data: { amount: amountMajor },
  });

  const remaining = await client.price.count({
    where: { priceSetId: link.priceSetId, currencyCode: code },
  });
  if (remaining === 0) {
    await client.price.create({
      data: {
        priceSetId: link.priceSetId,
        currencyCode: code,
        amount: amountMajor,
      },
    });
  }
}

export async function upsertVariantPrice(
  client: DbClient,
  variantId: string,
  currencyCode: SupportedCurrency,
  amountMinor: number,
  compareAtMinor?: number | null,
): Promise<void> {
  if (!Number.isFinite(amountMinor) || amountMinor < 0) {
    throw new Error("INVALID_AMOUNT");
  }
  await client.variantPrice.upsert({
    where: {
      variantId_currencyCode: { variantId, currencyCode },
    },
    create: {
      variantId,
      currencyCode,
      amountMinor,
      compareAtMinor: compareAtMinor ?? null,
    },
    update: {
      amountMinor,
      compareAtMinor: compareAtMinor ?? null,
    },
  });
}

export async function getVariantAmountMinor(
  variantId: string,
  currency: SupportedCurrency = STORE_CURRENCY,
  client: DbClient = prisma,
): Promise<number | null> {
  const row = await client.variantPrice.findUnique({
    where: { variantId_currencyCode: { variantId, currencyCode: currency } },
    select: { amountMinor: true },
  });
  return row?.amountMinor ?? null;
}

export async function resolveVariantStorePrice(
  variantId: string,
  client: DbClient = prisma,
): Promise<{ amountMinor: number; compareAtMinor: number | null }> {
  const { resolveRegionId } = await import("@/lib/commerce/regions");
  const { resolveVariantPriceForStore } = await import(
    "@/lib/commerce/pricing-service"
  );
  try {
    const regionId = await resolveRegionId({});
    return resolveVariantPriceForStore(variantId, regionId, client);
  } catch {
    const row = await client.variantPrice.findUnique({
      where: {
        variantId_currencyCode: { variantId, currencyCode: STORE_CURRENCY },
      },
    });
    if (row) {
      return {
        amountMinor: row.amountMinor,
        compareAtMinor: row.compareAtMinor,
      };
    }

    const variant = await client.productVariant.findUnique({
      where: { id: variantId },
      include: {
        product: { select: { priceCents: true, compareAtCents: true } },
      },
    });
    if (!variant) {
      throw new Error("VARIANT_NOT_FOUND");
    }
    return {
      amountMinor: variant.product.priceCents,
      compareAtMinor: variant.product.compareAtCents,
    };
  }
}

/** Denormalize catalog “from” price on Product for sorting/list cards. */
export async function syncProductCatalogPrice(
  productId: string,
  client: DbClient = prisma,
): Promise<void> {
  const variants = await client.productVariant.findMany({
    where: { productId },
    select: { id: true },
  });
  if (variants.length === 0) {
    return;
  }

  const prices = await client.variantPrice.findMany({
    where: {
      variantId: { in: variants.map((v) => v.id) },
      currencyCode: STORE_CURRENCY,
    },
    select: { amountMinor: true, compareAtMinor: true },
  });

  if (prices.length === 0) {
    return;
  }

  const amountMinor = Math.min(...prices.map((p) => p.amountMinor));
  const compareCandidates = prices
    .map((p) => p.compareAtMinor)
    .filter((v): v is number => v != null && v > amountMinor);
  const compareAtCents =
    compareCandidates.length > 0
      ? Math.min(...compareCandidates)
      : null;

  await client.product.update({
    where: { id: productId },
    data: { priceCents: amountMinor, compareAtCents },
  });
}

export function pickPricesForCurrency(
  prices: VariantPriceRow[],
  currency: SupportedCurrency = STORE_CURRENCY,
): { amountMinor: number; compareAtMinor: number | null } | null {
  const row = prices.find((p) => p.currencyCode === currency);
  if (!row) {
    return null;
  }
  return {
    amountMinor: row.amountMinor,
    compareAtMinor: row.compareAtMinor,
  };
}