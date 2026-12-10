import { prisma } from "@/lib/db/prisma";
import { Prisma } from "@prisma/client";

/** Prisma include without `orderBy: rank` (works when client is not regenerated). */
export const catalogProductInclude = {
  category: true,
  images: { orderBy: { sortOrder: "asc" as const } },
  ownedOptions: {
    include: { values: { orderBy: { value: "asc" as const } } },
  },
  optionAssignments: {
    include: {
      option: {
        include: { values: { orderBy: { value: "asc" as const } } },
      },
    },
  },
  variants: {
    orderBy: { createdAt: "asc" as const },
    include: {
      prices: true,
      optionValues: {
        include: {
          optionValue: { include: { option: true } },
        },
      },
    },
  },
} as const;

type SortableProductRow = {
  id: string;
  optionAssignments?: Array<{
    optionId: string;
    rank?: number;
    option: unknown;
  }>;
  variants?: Array<{
    id: string;
    rank?: number;
    createdAt: Date;
  }>;
};

type RankMaps = {
  assignmentRankByOptionId: Map<string, number>;
  variantRankById: Map<string, number>;
};

async function loadRankMaps(productIds: string[]): Promise<Map<string, RankMaps>> {
  const byProduct = new Map<string, RankMaps>();
  if (productIds.length === 0) {
    return byProduct;
  }

  const idList = Prisma.join(productIds.map((id) => Prisma.sql`${id}::uuid`));

  const [assignments, variants] = await Promise.all([
    prisma.$queryRaw<{ productId: string; optionId: string; rank: number }[]>`
      SELECT "productId", "optionId", rank
      FROM "ProductOptionAssignment"
      WHERE "productId" IN (${idList})
    `,
    prisma.$queryRaw<{ productId: string; id: string; rank: number }[]>`
      SELECT "productId", id, rank
      FROM "ProductVariant"
      WHERE "productId" IN (${idList})
    `,
  ]);

  for (const id of productIds) {
    byProduct.set(id, {
      assignmentRankByOptionId: new Map(),
      variantRankById: new Map(),
    });
  }

  for (const row of assignments) {
    byProduct.get(row.productId)?.assignmentRankByOptionId.set(row.optionId, row.rank);
  }
  for (const row of variants) {
    byProduct.get(row.productId)?.variantRankById.set(row.id, row.rank);
  }

  return byProduct;
}

function applySort<T extends SortableProductRow>(row: T, maps: RankMaps | undefined): T {
  if (!maps) {
    return row;
  }

  if (row.optionAssignments?.length) {
    const { assignmentRankByOptionId } = maps;
    row.optionAssignments = [...row.optionAssignments]
      .map((a) => ({
        ...a,
        rank: assignmentRankByOptionId.get(a.optionId) ?? a.rank ?? 0,
      }))
      .sort(
        (a, b) =>
          (a.rank ?? 0) - (b.rank ?? 0) ||
          a.optionId.localeCompare(b.optionId),
      );
  }

  if (row.variants?.length) {
    const { variantRankById } = maps;
    row.variants = [...row.variants]
      .map((v) => ({
        ...v,
        rank: variantRankById.get(v.id) ?? v.rank ?? 0,
      }))
      .sort(
        (a, b) =>
          (a.rank ?? 0) - (b.rank ?? 0) ||
          a.createdAt.getTime() - b.createdAt.getTime(),
      );
  }

  return row;
}

/** Sort option assignments and variants by DB `rank` (safe with a stale Prisma Client). */
export async function sortCatalogProductRelations<T extends SortableProductRow>(
  row: T,
): Promise<T> {
  const maps = await loadRankMaps([row.id]);
  return applySort(row, maps.get(row.id));
}

export async function sortCatalogProductRelationsList<T extends SortableProductRow>(
  rows: T[],
): Promise<T[]> {
  const maps = await loadRankMaps(rows.map((r) => r.id));
  return rows.map((row) => applySort(row, maps.get(row.id)));
}