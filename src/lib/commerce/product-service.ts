import { PublishStatus, type Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import {
  medusaCreateProductSchema,
  type MedusaCreateProductInput,
} from "@/lib/commerce/types";
import { legacyCartFieldsFromValues } from "@/features/admin/lib/parse-variant-options";
import { syncProductCatalogPrice } from "@/lib/money/variant-prices";

type DbClient = typeof prisma | Prisma.TransactionClient;

function toPublishStatus(status: MedusaCreateProductInput["status"]): PublishStatus {
  if (status === "draft") {
    return PublishStatus.DRAFT;
  }
  if (status === "archived") {
    return PublishStatus.ARCHIVED;
  }
  return PublishStatus.ACTIVE;
}

function optionKey(title: string): string {
  return title.trim();
}

function variantOptionValue(
  options: Record<string, string>,
  title: string,
): string | undefined {
  if (options[title] !== undefined) {
    return options[title];
  }
  const lower = title.toLowerCase();
  for (const [key, value] of Object.entries(options)) {
    if (key.toLowerCase() === lower) {
      return value;
    }
  }
  return undefined;
}

export async function createProduct(
  raw: MedusaCreateProductInput,
  client: DbClient = prisma,
) {
  const input = medusaCreateProductSchema.parse(raw);

  const optionTitles = input.options.map((o) => optionKey(o.title));
  if (new Set(optionTitles).size !== optionTitles.length) {
    throw new Error("DUPLICATE_OPTION_TITLE");
  }

  const valueSets = new Map<string, Set<string>>();
  for (const opt of input.options) {
    valueSets.set(optionKey(opt.title), new Set(opt.values));
  }

  const comboKeys = new Set<string>();
  for (const variant of input.variants) {
    const keys = Object.keys(variant.options).map(optionKey);
    if (keys.length !== optionTitles.length) {
      throw new Error("VARIANT_OPTION_COUNT_MISMATCH");
    }
    for (const title of optionTitles) {
      const val = variantOptionValue(variant.options, title);
      if (!val) {
        throw new Error(`VARIANT_MISSING_OPTION:${title}`);
      }
      const allowed = valueSets.get(title);
      if (!allowed?.has(val)) {
        throw new Error(`VARIANT_INVALID_OPTION_VALUE:${title}:${val}`);
      }
    }
    const combo = optionTitles
      .map((t) => `${t}=${variantOptionValue(variant.options, t)}`)
      .join("|");
    if (comboKeys.has(combo)) {
      throw new Error("DUPLICATE_VARIANT_COMBINATION");
    }
    comboKeys.add(combo);
  }

  const run = async (tx: Prisma.TransactionClient) => {
    const product = await tx.product.create({
      data: {
        name: input.title,
        slug: input.handle,
        description: input.description ?? "",
        priceCents: 0,
        status: toPublishStatus(input.status),
      },
    });

    const optionValueIdByTitle = new Map<string, Map<string, string>>();

    for (const opt of input.options) {
      const title = optionKey(opt.title);
      const optionRow = await tx.productOption.create({
        data: {
          productId: product.id,
          label: title,
          type: "select",
        },
      });
      const byValue = new Map<string, string>();
      for (const value of opt.values) {
        const valueRow = await tx.productOptionValue.create({
          data: { optionId: optionRow.id, value },
        });
        byValue.set(value, valueRow.id);
      }
      optionValueIdByTitle.set(title, byValue);
    }

    for (const variant of input.variants) {
      const valueStrings = optionTitles.map(
        (t) => variantOptionValue(variant.options, t) ?? "Default",
      );
      const legacy = legacyCartFieldsFromValues(valueStrings);

      const variantRow = await tx.productVariant.create({
        data: {
          productId: product.id,
          sku: variant.sku,
          title: variant.title,
          size: legacy.size,
          color: legacy.color,
          colorHex: legacy.colorHex,
          manageInventory: variant.manage_inventory ?? true,
          rank: variant.rank ?? 0,
        },
      });

      for (const title of optionTitles) {
        const optValue = variantOptionValue(variant.options, title);
        if (!optValue) {
          throw new Error(`VARIANT_MISSING_OPTION:${title}`);
        }
        const valueId = optionValueIdByTitle.get(title)?.get(optValue);
        if (!valueId) {
          throw new Error(`OPTION_VALUE_NOT_FOUND:${title}:${optValue}`);
        }
        await tx.productVariantOptionValue.create({
          data: { variantId: variantRow.id, optionValueId: valueId },
        });
      }

      const priceSet = await tx.priceSet.create({ data: {} });
      await tx.productVariantPriceSet.create({
        data: { variantId: variantRow.id, priceSetId: priceSet.id },
      });

      for (const price of variant.prices) {
        const priceRow = await tx.price.create({
          data: {
            priceSetId: priceSet.id,
            currencyCode: price.currency_code.toUpperCase(),
            amount: price.amount,
            minQuantity: price.min_quantity ?? 1,
            maxQuantity: price.max_quantity ?? null,
          },
        });
        if (price.region_id) {
          await tx.priceRule.create({
            data: {
              priceId: priceRow.id,
              attribute: "region_id",
              value: price.region_id,
            },
          });
        }

        const minor = Math.round(price.amount * 100);
        await tx.variantPrice.upsert({
          where: {
            variantId_currencyCode: {
              variantId: variantRow.id,
              currencyCode: price.currency_code.toUpperCase(),
            },
          },
          create: {
            variantId: variantRow.id,
            currencyCode: price.currency_code.toUpperCase(),
            amountMinor: minor,
          },
          update: { amountMinor: minor },
        });
      }
    }

    await syncProductCatalogPrice(product.id, tx);
    return product;
  };

  if ("$transaction" in client) {
    return client.$transaction(run);
  }
  return run(client as Prisma.TransactionClient);
}