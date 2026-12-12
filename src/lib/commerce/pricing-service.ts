import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { CalculatedPrice } from "@/lib/commerce/types";
import {
  STORE_CURRENCY,
  type SupportedCurrency,
} from "@/lib/money/constants";

type DbClient = typeof prisma | Prisma.TransactionClient;

/**
 * Price resolution precedence (documented):
 * 1. PriceSet row with PriceRule region_id = context regionId (qty-aware)
 * 2. PriceSet row matching region currency, no rules
 * 3. Legacy VariantPrice for currency (minor units)
 * 4. Legacy Product.priceCents when store currency matches
 */

function majorToMinor(amount: Prisma.Decimal | number, currencyCode: string): number {
  const n = typeof amount === "number" ? amount : Number(amount);
  const code = currencyCode.toUpperCase();
  if (code === "INR" || code === "USD") {
    return Math.round(n * 100);
  }
  return Math.round(n * 100);
}

function pickWinningPrice(
  prices: Array<{
    id: string;
    currencyCode: string;
    amount: Prisma.Decimal;
    minQuantity: number | null;
    maxQuantity: number | null;
    rules: { attribute: string; value: string }[];
  }>,
  regionId: string,
  currencyCode: string,
  quantity = 1,
) {
  const inCurrency = prices.filter(
    (p) => p.currencyCode.toUpperCase() === currencyCode.toUpperCase(),
  );
  if (inCurrency.length === 0) {
    return null;
  }

  const qtyOk = (p: (typeof inCurrency)[0]) => {
    const min = p.minQuantity ?? 1;
    const max = p.maxQuantity;
    if (quantity < min) {
      return false;
    }
    if (max != null && quantity > max) {
      return false;
    }
    return true;
  };

  const withRegion = inCurrency.filter(
    (p) =>
      qtyOk(p) &&
      p.rules.some((r) => r.attribute === "region_id" && r.value === regionId),
  );
  if (withRegion.length > 0) {
    return withRegion.reduce((a, b) =>
      Number(a.amount) <= Number(b.amount) ? a : b,
    );
  }

  const currencyOnly = inCurrency.filter(
    (p) => qtyOk(p) && p.rules.length === 0,
  );
  if (currencyOnly.length > 0) {
    return currencyOnly.reduce((a, b) =>
      Number(a.amount) <= Number(b.amount) ? a : b,
    );
  }

  return inCurrency.find(qtyOk) ?? null;
}

export async function getCalculatedPrices(
  variantIds: string[],
  opts: {
    regionId: string;
    currencyCode?: SupportedCurrency;
    quantity?: number;
    client?: DbClient;
  },
): Promise<Map<string, CalculatedPrice | null>> {
  const client = opts.client ?? prisma;
  const result = new Map<string, CalculatedPrice | null>();
  if (variantIds.length === 0) {
    return result;
  }

  const region = await client.region.findUnique({
    where: { id: opts.regionId },
    select: { currencyCode: true },
  });
  const currency =
    opts.currencyCode ??
    (region?.currencyCode.toUpperCase() as SupportedCurrency | undefined) ??
    STORE_CURRENCY;

  const links = await client.productVariantPriceSet.findMany({
    where: { variantId: { in: variantIds } },
    select: {
      variantId: true,
      priceSetId: true,
      priceSet: {
        select: {
          prices: {
            select: {
              id: true,
              currencyCode: true,
              amount: true,
              minQuantity: true,
              maxQuantity: true,
              rules: { select: { attribute: true, value: true } },
            },
          },
        },
      },
    },
  });

  const linkByVariant = new Map(links.map((l) => [l.variantId, l]));
  const needsFallback: string[] = [];

  for (const variantId of variantIds) {
    const link = linkByVariant.get(variantId);
    if (link && link.priceSet.prices.length > 0) {
      const won = pickWinningPrice(
        link.priceSet.prices,
        opts.regionId,
        currency,
        opts.quantity ?? 1,
      );
      if (won) {
        const minor = majorToMinor(won.amount, won.currencyCode);
        result.set(variantId, {
          calculated_amount: Number(won.amount),
          currency_code: won.currencyCode.toLowerCase(),
          amount_minor: minor,
          price_set_id: link.priceSetId,
          price_id: won.id,
        });
        continue;
      }
    }
    needsFallback.push(variantId);
  }

  if (needsFallback.length > 0) {
    const [legacyRows, variantRows] = await Promise.all([
      client.variantPrice.findMany({
        where: {
          variantId: { in: needsFallback },
          currencyCode: currency,
        },
        select: { variantId: true, amountMinor: true },
      }),
      currency === STORE_CURRENCY
        ? client.productVariant.findMany({
            where: { id: { in: needsFallback } },
            select: { id: true, product: { select: { priceCents: true } } },
          })
        : Promise.resolve([]),
    ]);

    const legacyByVariant = new Map(
      legacyRows.map((row) => [row.variantId, row.amountMinor]),
    );
    const variantById = new Map(variantRows.map((row) => [row.id, row]));

    for (const variantId of needsFallback) {
      const link = linkByVariant.get(variantId);
      const legacyMinor = legacyByVariant.get(variantId);
      if (legacyMinor != null) {
        result.set(variantId, {
          calculated_amount: legacyMinor / 100,
          currency_code: currency.toLowerCase(),
          amount_minor: legacyMinor,
          price_set_id: link?.priceSetId ?? "",
          price_id: null,
        });
        continue;
      }

      const variant = variantById.get(variantId);
      if (variant && currency === STORE_CURRENCY) {
        result.set(variantId, {
          calculated_amount: variant.product.priceCents / 100,
          currency_code: currency.toLowerCase(),
          amount_minor: variant.product.priceCents,
          price_set_id: link?.priceSetId ?? "",
          price_id: null,
        });
      } else {
        result.set(variantId, null);
      }
    }
  }

  return result;
}

export async function resolveVariantPriceForStore(
  variantId: string,
  regionId: string,
  client: DbClient = prisma,
): Promise<{ amountMinor: number; compareAtMinor: number | null }> {
  const map = await getCalculatedPrices([variantId], { regionId, client });
  const calc = map.get(variantId);
  if (calc) {
    return { amountMinor: calc.amount_minor, compareAtMinor: null };
  }
  throw new Error("VARIANT_PRICE_NOT_FOUND");
}