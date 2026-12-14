import type { Prisma } from "@prisma/client";

import {
  comboSignature,
  legacyCartFieldsFromValues,
} from "@/features/admin/lib/parse-variant-options";
import { upsertVariantPriceFull } from "@/lib/money/variant-prices";

export type CreateProductVariantInput = {
  productId: string;
  title: string;
  sku: string;
  stock: number;
  priceInrMinor: number;
  priceUsdMinor?: number | null;
  compareAtInrMinor?: number | null;
  optionValueIds: string[];
  size?: string;
  color?: string;
};

export class CreateVariantError extends Error {
  constructor(
    message: string,
    readonly code:
      | "SKU_TAKEN"
      | "DUPLICATE_COMBO"
      | "INVALID_OPTION"
      | "INVALID_INPUT",
  ) {
    super(message);
    this.name = "CreateVariantError";
  }
}

async function comboExists(
  tx: Prisma.TransactionClient,
  productId: string,
  optionValueIds: string[],
): Promise<boolean> {
  if (optionValueIds.length === 0) {
    return false;
  }
  const target = comboSignature(optionValueIds);
  const variants = await tx.productVariant.findMany({
    where: { productId },
    include: { optionValues: { select: { optionValueId: true } } },
  });
  return variants.some(
    (v) =>
      comboSignature(v.optionValues.map((o) => o.optionValueId)) === target,
  );
}

export async function createProductVariantOnProduct(
  tx: Prisma.TransactionClient,
  input: CreateProductVariantInput,
): Promise<string> {
  const title = input.title.trim();
  const sku = input.sku.trim();
  if (!title || !sku || input.stock < 0 || input.priceInrMinor < 0) {
    throw new CreateVariantError("Invalid variant fields", "INVALID_INPUT");
  }

  const skuOwner = await tx.productVariant.findUnique({
    where: { sku },
    select: { id: true, productId: true },
  });
  if (skuOwner) {
    throw new CreateVariantError("SKU already in use", "SKU_TAKEN");
  }

  if (input.optionValueIds.length > 0) {
    if (await comboExists(tx, input.productId, input.optionValueIds)) {
      throw new CreateVariantError(
        "This option combination already exists",
        "DUPLICATE_COMBO",
      );
    }

    const valueRows = await tx.productOptionValue.findMany({
      where: { id: { in: input.optionValueIds } },
      include: { option: true },
    });
    if (valueRows.length !== input.optionValueIds.length) {
      throw new CreateVariantError("Invalid option selection", "INVALID_OPTION");
    }

    const productOptionIds = new Set(
      (
        await tx.productOptionAssignment.findMany({
          where: { productId: input.productId },
          select: { optionId: true },
        })
      ).map((a) => a.optionId),
    );
    const ownedOptionIds = new Set(
      (
        await tx.productOption.findMany({
          where: { productId: input.productId },
          select: { id: true },
        })
      ).map((o) => o.id),
    );
    const allowed = new Set([...productOptionIds, ...ownedOptionIds]);
    for (const row of valueRows) {
      if (!allowed.has(row.optionId)) {
        throw new CreateVariantError("Option not on this product", "INVALID_OPTION");
      }
    }

    const valueStrings = valueRows
      .sort((a, b) => a.option.label.localeCompare(b.option.label))
      .map((r) => r.value);
    const legacy = legacyCartFieldsFromValues(valueStrings);

    const variant = await tx.productVariant.create({
      data: {
        productId: input.productId,
        sku,
        title,
        size: legacy.size,
        color: legacy.color,
        colorHex: legacy.colorHex,
        stock: input.stock,
        manageInventory: true,
      },
    });

    for (const optionValueId of input.optionValueIds) {
      await tx.productVariantOptionValue.create({
        data: { variantId: variant.id, optionValueId },
      });
    }

    await upsertVariantPriceFull(
      tx,
      variant.id,
      "INR",
      input.priceInrMinor,
      input.compareAtInrMinor ?? null,
    );
    if (input.priceUsdMinor != null && input.priceUsdMinor >= 0) {
      await upsertVariantPriceFull(tx, variant.id, "USD", input.priceUsdMinor);
    }

    return variant.id;
  }

  const size = (input.size ?? "Default").trim() || "Default";
  const color = (input.color ?? "Default").trim() || "Default";

  const variant = await tx.productVariant.create({
    data: {
      productId: input.productId,
      sku,
      title,
      size,
      color,
      stock: input.stock,
      manageInventory: true,
    },
  });

  await upsertVariantPriceFull(
    tx,
    variant.id,
    "INR",
    input.priceInrMinor,
    input.compareAtInrMinor ?? null,
  );
  if (input.priceUsdMinor != null && input.priceUsdMinor >= 0) {
    await upsertVariantPriceFull(tx, variant.id, "USD", input.priceUsdMinor);
  }

  return variant.id;
}