import { productImageUrls } from "@/features/products/lib/product-image";
import type { Product, ProductBadge } from "@/features/products/types";
import { STORE_CURRENCY } from "@/lib/money/constants";
import { pickPricesForCurrency } from "@/lib/money/variant-prices";
import type {
  Category,
  Product as DbProduct,
  ProductBadge as DbProductBadge,
  ProductImage,
  ProductVariant,
  VariantPrice,
} from "@prisma/client";

export type ProductVariantWithRelations = ProductVariant & {
  prices: VariantPrice[];
  optionValues?: {
    optionValue: {
      id: string;
      value: string;
      option: { id: string; label: string };
    };
  }[];
};

export type ProductWithRelations = DbProduct & {
  category: Category | null;
  images: ProductImage[];
  ownedOptions?: {
    id: string;
    label: string;
    values: { id: string; value: string }[];
  }[];
  optionAssignments?: {
    rank: number;
    optionId: string;
    option: {
      id: string;
      label: string;
      values: { id: string; value: string }[];
    };
  }[];
  variants: ProductVariantWithRelations[];
};

function mapBadge(badge: DbProductBadge | null): ProductBadge | undefined {
  if (badge === "NEW") {
    return "New";
  }
  if (badge === "SALE") {
    return "Sale";
  }
  return undefined;
}

function mapVariant(
  variant: ProductVariant & { prices: VariantPrice[] },
  productFallback: { priceCents: number; compareAtCents: number | null },
) {
  const store = pickPricesForCurrency(variant.prices, STORE_CURRENCY);
  const priceCents = store?.amountMinor ?? productFallback.priceCents;
  const compareAt = store?.compareAtMinor ?? productFallback.compareAtCents;
  return {
    id: variant.id,
    title: variant.title,
    size: variant.size,
    color: variant.color,
    colorHex: variant.colorHex,
    stock: variant.stock,
    priceCents,
    compareAtCents:
      compareAt != null && compareAt > priceCents ? compareAt : undefined,
  };
}

export function mapProduct(record: ProductWithRelations): Product {
  const sortedImages = [...record.images].sort((a, b) => a.sortOrder - b.sortOrder);
  const fallback = {
    priceCents: record.priceCents,
    compareAtCents: record.compareAtCents,
  };
  const variants = record.variants.map((v) => mapVariant(v, fallback));
  const priceCents =
    variants.length > 0
      ? Math.min(...variants.map((v) => v.priceCents))
      : record.priceCents;
  const compareCandidates = variants
    .map((v) => v.compareAtCents)
    .filter((v): v is number => v != null && v > priceCents);
  const compareAtCents =
    compareCandidates.length > 0
      ? Math.min(...compareCandidates)
      : record.compareAtCents ?? undefined;

  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    description: record.description,
    priceCents,
    compareAtCents:
      compareAtCents != null && compareAtCents > priceCents
        ? compareAtCents
        : undefined,
    category: record.category?.name ?? "Uncategorized",
    categorySlug: record.category?.slug,
    images: productImageUrls(sortedImages.map((image) => image.url)),
    badge: mapBadge(record.badge),
    variants,
    inStock: variants.some((variant) => variant.stock > 0),
    createdAt: record.createdAt.toISOString(),
  };
}