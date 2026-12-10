import { PublishStatus, type Prisma } from "@prisma/client";

import { legacyCartFieldsFromValues } from "@/features/admin/lib/parse-variant-options";
import {
  publishProductSchema,
  type PublishProductInput,
} from "@/lib/commerce/types";
import { prisma } from "@/lib/db/prisma";
import { upsertVariantPriceFull } from "@/lib/money/variant-prices";
import { syncProductCatalogPrice } from "@/lib/money/variant-prices";

type DbClient = typeof prisma | Prisma.TransactionClient;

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

function toPublishStatus(
  status: PublishProductInput["status"],
): PublishStatus {
  if (status === "draft") {
    return PublishStatus.DRAFT;
  }
  if (status === "archived") {
    return PublishStatus.ARCHIVED;
  }
  return PublishStatus.ACTIVE;
}

type ResolvedOption = {
  optionId: string;
  label: string;
  rank: number;
  valueIdByLabel: Map<string, string>;
};

/** Works before/after Prisma Client regen (`rank` on ProductOptionAssignment). */
async function assignProductOption(
  tx: Prisma.TransactionClient,
  productId: string,
  optionId: string,
  rank: number,
) {
  await tx.productOptionAssignment.create({
    data: { productId, optionId },
  });
  await tx.$executeRaw`
    UPDATE "ProductOptionAssignment"
    SET rank = ${rank}
    WHERE "productId" = ${productId}::uuid AND "optionId" = ${optionId}::uuid
  `;
}

export async function publishProduct(
  raw: PublishProductInput & {
    categoryId?: string | null;
    badge?: "NEW" | "SALE" | null;
    imageUrl?: string;
  },
  client: DbClient = prisma,
) {
  const input = publishProductSchema.parse(raw);
  const optionsInput = input.enable_variants
    ? input.options
    : [{ title: "Style", values: ["Default"] }];

  if (optionsInput.length === 0) {
    throw new Error("OPTIONS_REQUIRED");
  }

  const run = async (tx: Prisma.TransactionClient) => {
    const product = await tx.product.create({
      data: {
        name: input.title,
        slug: input.handle,
        description: input.description ?? "",
        priceCents: 0,
        status: toPublishStatus(input.status),
        categoryId: raw.categoryId ?? undefined,
        badge: raw.badge ?? undefined,
        images: raw.imageUrl
          ? { create: [{ url: raw.imageUrl, sortOrder: 0 }] }
          : undefined,
      },
    });

    const resolvedOptions: ResolvedOption[] = [];

    for (let rank = 0; rank < optionsInput.length; rank++) {
      const opt = optionsInput[rank]!;
      if ("id" in opt) {
        const globalOption = await tx.productOption.findUnique({
          where: { id: opt.id },
          include: { values: true },
        });
        if (!globalOption) {
          throw new Error(`OPTION_NOT_FOUND:${opt.id}`);
        }
        await assignProductOption(tx, product.id, globalOption.id, rank);
        const valueIdByLabel = new Map<string, string>();
        for (const valueId of opt.value_ids) {
          const valueRow = globalOption.values.find((v) => v.id === valueId);
          if (!valueRow) {
            throw new Error(`OPTION_VALUE_NOT_FOUND:${valueId}`);
          }
          valueIdByLabel.set(valueRow.value, valueRow.id);
        }
        for (const value of opt.values) {
          const existing = globalOption.values.find((v) => v.value === value);
          if (existing) {
            valueIdByLabel.set(value, existing.id);
            continue;
          }
          const created = await tx.productOptionValue.create({
            data: { optionId: globalOption.id, value },
          });
          valueIdByLabel.set(value, created.id);
        }
        resolvedOptions.push({
          optionId: globalOption.id,
          label: globalOption.label,
          rank,
          valueIdByLabel,
        });
      } else {
        const title = optionKey(opt.title);
        const optionRow = await tx.productOption.create({
          data: { productId: product.id, label: title, type: "select" },
        });
        await assignProductOption(tx, product.id, optionRow.id, rank);
        const valueIdByLabel = new Map<string, string>();
        for (const value of opt.values) {
          const valueRow = await tx.productOptionValue.create({
            data: { optionId: optionRow.id, value },
          });
          valueIdByLabel.set(value, valueRow.id);
        }
        resolvedOptions.push({
          optionId: optionRow.id,
          label: title,
          rank,
          valueIdByLabel,
        });
      }
    }

    const optionLabels = resolvedOptions.map((o) => o.label);

    for (const variant of input.variants) {
      if (variant.should_create === false) {
        continue;
      }

      for (const label of optionLabels) {
        const val = variantOptionValue(variant.options, label);
        if (!val) {
          throw new Error(`VARIANT_MISSING_OPTION:${label}`);
        }
      }

      const optionValueIds: string[] = [];
      const valueStrings: string[] = [];
      for (const resolved of resolvedOptions) {
        const val = variantOptionValue(variant.options, resolved.label)!;
        const valueId = resolved.valueIdByLabel.get(val);
        if (!valueId) {
          throw new Error(`VARIANT_INVALID_VALUE:${resolved.label}:${val}`);
        }
        optionValueIds.push(valueId);
        valueStrings.push(val);
      }

      const legacy = legacyCartFieldsFromValues(valueStrings);

      const variantRow = await tx.productVariant.create({
        data: {
          productId: product.id,
          sku: variant.sku,
          title: variant.title,
          size: legacy.size,
          color: legacy.color,
          colorHex: legacy.colorHex,
          stock: variant.stock ?? 0,
          manageInventory: variant.manage_inventory ?? true,
          rank: variant.rank ?? 0,
          weight: variant.weight ?? undefined,
          width: variant.width ?? undefined,
          height: variant.height ?? undefined,
          length: variant.length ?? undefined,
          hsCode: variant.hs_code ?? undefined,
          originCountry: variant.origin_country ?? undefined,
        },
      });

      for (const optionValueId of optionValueIds) {
        await tx.productVariantOptionValue.create({
          data: { variantId: variantRow.id, optionValueId },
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
        await upsertVariantPriceFull(
          tx,
          variantRow.id,
          price.currency_code.toUpperCase() as "INR" | "USD",
          minor,
        );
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