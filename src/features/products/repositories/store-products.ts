import { prisma } from "@/lib/db/prisma";
import {
  catalogProductInclude,
  sortCatalogProductRelations,
  sortCatalogProductRelationsList,
} from "@/lib/db/sort-product-relations";
import { getCalculatedPrices } from "@/lib/commerce/pricing-service";
import { resolveRegionId } from "@/lib/commerce/regions";
import { toStoreProduct } from "@/lib/commerce/store-mapper";
import type { ProductWithRelations } from "@/features/products/repositories/map-product";

const catalogWhere = {
  deletedAt: null,
  status: "ACTIVE" as const,
};

export async function listStoreProducts(query: {
  regionId?: string | null;
  country?: string | null;
  limit?: number;
  offset?: number;
  handle?: string | null;
}) {
  const regionId = await resolveRegionId({
    regionId: query.regionId,
    countryIso2: query.country,
  });

  if (query.handle) {
    const found = await prisma.product.findFirst({
      where: { ...catalogWhere, slug: query.handle },
      include: catalogProductInclude,
    });
    if (!found) {
      return { region_id: regionId, products: [], count: 0 };
    }
    const row = await sortCatalogProductRelations(found);
    const variantIds = row.variants.map((v) => v.id);
    const calculated = await getCalculatedPrices(variantIds, { regionId });
    return {
      region_id: regionId,
      products: [toStoreProduct(row as ProductWithRelations, calculated)],
      count: 1,
    };
  }

  const take = Math.min(query.limit ?? 20, 100);
  const skip = query.offset ?? 0;

  const [rawRows, count] = await Promise.all([
    prisma.product.findMany({
      where: catalogWhere,
      include: catalogProductInclude,
      orderBy: { createdAt: "desc" },
      take,
      skip,
    }),
    prisma.product.count({ where: catalogWhere }),
  ]);
  const rows = await sortCatalogProductRelationsList(rawRows);

  const variantIds = rows.flatMap((r) => r.variants.map((v) => v.id));
  const calculated = await getCalculatedPrices(variantIds, { regionId });

  return {
    region_id: regionId,
    products: rows.map((r) =>
      toStoreProduct(r as ProductWithRelations, calculated),
    ),
    count,
    limit: take,
    offset: skip,
  };
}