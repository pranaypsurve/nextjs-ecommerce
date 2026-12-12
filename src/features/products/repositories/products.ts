import { cache } from "react";
import { unstable_cache } from "next/cache";

import { prisma } from "@/lib/db/prisma";
import {
  catalogProductInclude,
  sortCatalogProductRelations,
  sortCatalogProductRelationsList,
} from "@/lib/db/sort-product-relations";
import { getCalculatedPrices } from "@/lib/commerce/pricing-service";
import { resolveRegionId } from "@/lib/commerce/regions";
import { applyCalculatedToCatalogProduct } from "@/lib/commerce/store-mapper";
import type { ProductWithRelations } from "@/features/products/repositories/map-product";
import type { Product } from "@/features/products/types";

const catalogWhere = {
  deletedAt: null,
  status: "ACTIVE" as const,
};

async function toProductList(rows: ProductWithRelations[]): Promise<Product[]> {
  const regionId = await resolveRegionId({});
  const variantIds = rows.flatMap((r) => r.variants.map((v) => v.id));
  const calculated = await getCalculatedPrices(variantIds, { regionId });
  return rows.map((row) => applyCalculatedToCatalogProduct(row, calculated));
}

export async function listProducts(): Promise<Product[]> {
  const rows = await sortCatalogProductRelationsList(
    await prisma.product.findMany({
      where: catalogWhere,
      include: catalogProductInclude,
      orderBy: { createdAt: "desc" },
    }),
  );
  return toProductList(rows as ProductWithRelations[]);
}

async function listRecentProductsUncached(limit: number): Promise<Product[]> {
  const rows = await sortCatalogProductRelationsList(
    await prisma.product.findMany({
      where: catalogWhere,
      include: catalogProductInclude,
      orderBy: { createdAt: "desc" },
      take: Math.min(Math.max(limit, 1), 48),
    }),
  );
  return toProductList(rows as ProductWithRelations[]);
}

const listRecentProductsCached = unstable_cache(
  async (limit: number) => listRecentProductsUncached(limit),
  ["store-recent-products"],
  { revalidate: 60, tags: ["catalog"] },
);

/** Home / hero — avoids loading the full catalog. */
export async function listRecentProducts(limit: number): Promise<Product[]> {
  return listRecentProductsCached(Math.min(Math.max(limit, 1), 48));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const found = await prisma.product.findFirst({
    where: { ...catalogWhere, slug },
    include: catalogProductInclude,
  });
  if (!found) {
    return null;
  }
  const row = await sortCatalogProductRelations(found);
  const regionId = await resolveRegionId({});
  const calculated = await getCalculatedPrices(
    row.variants.map((v) => v.id),
    { regionId },
  );
  return applyCalculatedToCatalogProduct(row as ProductWithRelations, calculated);
}

export async function listProductSlugs(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    where: catalogWhere,
    select: { slug: true },
  });
  return rows.map((row) => row.slug);
}

export type StoreCategory = {
  id: string;
  name: string;
  slug: string;
  /** Active, non-deleted products in this category. */
  productCount: number;
  /** Image of the newest product (for category tiles). */
  imageUrl: string | null;
};

async function listStoreCategoriesUncached(): Promise<StoreCategory[]> {
  const rows = await prisma.category.findMany({
    where: { deletedAt: null },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      products: {
        where: catalogWhere,
        orderBy: { createdAt: "desc" },
        select: {
          images: {
            orderBy: { sortOrder: "asc" },
            take: 1,
            select: { url: true },
          },
        },
      },
    },
  });

  const CATEGORY_SLUG_ORDER = [
    "sarees",
    "kurti-sets",
    "kurtis",
    "dupattas-and-stoles",
  ];

  const mapped = rows
    .filter((row) => row.products.length > 0)
    .map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      productCount: row.products.length,
      imageUrl:
        row.products.find((p) => p.images[0]?.url)?.images[0]?.url ?? null,
    }));

  return mapped.sort((a, b) => {
    const ai = CATEGORY_SLUG_ORDER.indexOf(a.slug);
    const bi = CATEGORY_SLUG_ORDER.indexOf(b.slug);
    const aRank = ai === -1 ? 99 : ai;
    const bRank = bi === -1 ? 99 : bi;
    if (aRank !== bRank) {
      return aRank - bRank;
    }
    return a.name.localeCompare(b.name);
  });
}

const listStoreCategoriesCached = unstable_cache(
  listStoreCategoriesUncached,
  ["store-categories"],
  { revalidate: 120, tags: ["catalog"] },
);

/** Categories that have at least one purchasable product. */
export const listStoreCategories = cache(async (): Promise<StoreCategory[]> =>
  listStoreCategoriesCached(),
);

export async function getStoreCategoryBySlug(
  slug: string,
): Promise<StoreCategory | null> {
  const all = await listStoreCategories();
  return all.find((category) => category.slug === slug) ?? null;
}

/** Same-category products (excluding the current one) for "You may also like". */
export async function listRelatedProducts(
  product: { id: string; category: string },
  limit = 4,
): Promise<Product[]> {
  const sameCategory = await prisma.product.findMany({
    where: {
      ...catalogWhere,
      id: { not: product.id },
      category: { name: product.category },
    },
    include: catalogProductInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  let rows = sameCategory;
  if (rows.length < limit) {
    const filler = await prisma.product.findMany({
      where: {
        ...catalogWhere,
        id: { notIn: [product.id, ...rows.map((r) => r.id)] },
      },
      include: catalogProductInclude,
      orderBy: { createdAt: "desc" },
      take: limit - rows.length,
    });
    rows = [...rows, ...filler];
  }

  const sorted = await sortCatalogProductRelationsList(rows);
  return toProductList(sorted as ProductWithRelations[]);
}

export type SitemapProductEntry = { slug: string; updatedAt: Date };

export async function listProductsForSitemap(): Promise<SitemapProductEntry[]> {
  return prisma.product.findMany({
    where: catalogWhere,
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}