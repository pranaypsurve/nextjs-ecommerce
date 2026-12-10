import type { CalculatedPrice } from "@/lib/commerce/types";
import { buildProductOptionGroups } from "@/lib/commerce/option-groups";
import {
  resolveStorefrontOptionGroups,
} from "@/features/products/lib/variant-option-availability";
import type { ProductWithRelations } from "@/features/products/repositories/map-product";
import { mapProduct } from "@/features/products/repositories/map-product";

export type StoreProductVariant = {
  id: string;
  title: string;
  sku: string;
  manage_inventory: boolean;
  options: { option_id: string; option_title: string; value: string }[];
  calculated_price: CalculatedPrice | null;
};

export type StoreProduct = {
  id: string;
  title: string;
  handle: string;
  description: string;
  status: string;
  options: { id: string; title: string; values: { id: string; value: string }[] }[];
  variants: StoreProductVariant[];
};

export function toStoreProduct(
  record: ProductWithRelations & {
    ownedOptions?: {
      id: string;
      label: string;
      values: { id: string; value: string }[];
    }[];
    variants: (ProductWithRelations["variants"][0] & {
      optionValues?: {
        optionValue: {
          id: string;
          value: string;
          option: { id: string; label: string };
        };
      }[];
    })[];
  },
  calculated: Map<string, CalculatedPrice | null>,
): StoreProduct {
  const options = buildProductOptionGroups(record);

  const variants: StoreProductVariant[] = record.variants.map((v) => ({
    id: v.id,
    title: v.title,
    sku: v.sku,
    manage_inventory: v.manageInventory,
    options:
      v.optionValues?.map((link) => ({
        option_id: link.optionValue.option.id,
        option_title: link.optionValue.option.label,
        value: link.optionValue.value,
      })) ?? [],
    calculated_price: calculated.get(v.id) ?? null,
  }));

  const status =
    record.status === "ACTIVE"
      ? "published"
      : record.status === "DRAFT"
        ? "draft"
        : "archived";

  return {
    id: record.id,
    title: record.name,
    handle: record.slug,
    description: record.description,
    status,
    options,
    variants,
  };
}

/** Storefront domain product with region-aware variant prices applied. */
export function applyCalculatedToCatalogProduct(
  record: ProductWithRelations,
  calculated: Map<string, CalculatedPrice | null>,
) {
  const base = mapProduct(record);
  const variantById = new Map(record.variants.map((v) => [v.id, v]));

  const variants = base.variants.map((v) => {
    const calc = calculated.get(v.id);
    const row = variantById.get(v.id);
    const options =
      row?.optionValues?.map((link) => ({
        optionTitle: link.optionValue.option.label,
        value: link.optionValue.value,
      })) ?? [];

    let next = { ...v, options };
    if (calc) {
      next = {
        ...next,
        priceCents: calc.amount_minor,
        calculatedPrice: {
          calculated_amount: calc.calculated_amount,
          currency_code: calc.currency_code,
          amount_minor: calc.amount_minor,
        },
      };
    }
    return next;
  });

  const optionGroups = resolveStorefrontOptionGroups(
    buildProductOptionGroups(record),
    variants,
  );

  const priceCents =
    variants.length > 0
      ? Math.min(...variants.map((v) => v.priceCents))
      : base.priceCents;
  const storeCurrency =
    variants.find((v) => v.calculatedPrice)?.calculatedPrice?.currency_code;

  return {
    ...base,
    variants,
    optionGroups: optionGroups.length > 0 ? optionGroups : undefined,
    priceCents,
    storeCurrencyCode: storeCurrency,
  };
}