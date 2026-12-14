import { prisma } from "@/lib/db/prisma";
import { sortCatalogProductRelations } from "@/lib/db/sort-product-relations";
import { formatStoreDate } from "@/lib/format-date";

export async function listAdminCollections() {
  const rows = await prisma.collection.findMany({
    where: { deletedAt: null },
    include: {
      _count: { select: { products: true } },
    },
    orderBy: { name: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    handle: row.handle,
    productCount: row._count.products,
    status: row.status === "ACTIVE" ? ("active" as const) : ("draft" as const),
  }));
}

export async function listAdminCategories() {
  const rows = await prisma.category.findMany({
    where: { deletedAt: null },
    include: {
      _count: { select: { products: { where: { deletedAt: null } } } },
    },
    orderBy: { name: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    productCount: row._count.products,
  }));
}

export async function listAdminProducts() {
  const rows = await prisma.product.findMany({
    where: { deletedAt: null },
    include: {
      category: { select: { name: true } },
      _count: { select: { variants: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.category?.name ?? "—",
    priceCents: row.priceCents,
    compareAtCents: row.compareAtCents,
    badge: row.badge,
    status: row.status,
    variantCount: row._count.variants,
    createdAt: formatStoreDate(row.createdAt),
    updatedAt: formatStoreDate(row.updatedAt),
  }));
}

export type AdminProductVariantEdit = {
  id: string;
  title: string;
  sku: string;
  stock: number;
  size: string;
  color: string;
  optionLabel: string;
  priceInrMinor: number;
  priceUsdMinor: number | null;
  compareAtInrMinor: number | null;
};

export type AdminOptionDimension = {
  optionId: string;
  label: string;
  values: { id: string; value: string }[];
};

export type AdminProductForEdit = {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  compareAtCents: number | null;
  badge: string | null;
  status: string;
  categoryId: string | null;
  imageUrl: string;
  optionGroups: { title: string; values: string[] }[];
  optionDimensions: AdminOptionDimension[];
  variants: AdminProductVariantEdit[];
};

export async function getAdminProductForEdit(
  id: string,
): Promise<AdminProductForEdit | null> {
  const row = await prisma.product.findFirst({
    where: { id, deletedAt: null },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      ownedOptions: {
        orderBy: { label: "asc" },
        include: { values: { orderBy: { value: "asc" } } },
      },
      optionAssignments: {
        include: {
          option: {
            include: { values: { orderBy: { value: "asc" } } },
          },
        },
      },
      variants: {
        orderBy: { createdAt: "asc" },
        include: {
          prices: true,
          optionValues: {
            include: {
              optionValue: { include: { option: true } },
            },
          },
        },
      },
    },
  });
  if (!row) {
    return null;
  }

  const sorted = await sortCatalogProductRelations(row);

  const optionDimensions: AdminOptionDimension[] =
    sorted.ownedOptions.length > 0
      ? sorted.ownedOptions.map((o) => ({
          optionId: o.id,
          label: o.label,
          values: o.values.map((v) => ({ id: v.id, value: v.value })),
        }))
      : sorted.optionAssignments!.map((a) => ({
          optionId: a.option.id,
          label: a.option.label,
          values: a.option.values.map((v) => ({ id: v.id, value: v.value })),
        }));

  const optionGroups = optionDimensions.map((d) => ({
    title: d.label,
    values: d.values.map((v) => v.value),
  }));

  const variants: AdminProductVariantEdit[] = sorted.variants.map((variant) => {
    const inr = variant.prices.find((p) => p.currencyCode === "INR");
    const usd = variant.prices.find((p) => p.currencyCode === "USD");
    const optionParts =
      variant.optionValues.length > 0
        ? [...variant.optionValues]
            .sort((a, b) =>
              a.optionValue.option.label.localeCompare(
                b.optionValue.option.label,
              ),
            )
            .map(
              (link) =>
                `${link.optionValue.option.label}: ${link.optionValue.value}`,
            )
        : [`Size: ${variant.size}`, `Color: ${variant.color}`];

    return {
      id: variant.id,
      title: variant.title,
      sku: variant.sku,
      stock: variant.stock,
      size: variant.size,
      color: variant.color,
      optionLabel: optionParts.join(" · "),
      priceInrMinor: inr?.amountMinor ?? row.priceCents,
      priceUsdMinor: usd?.amountMinor ?? null,
      compareAtInrMinor: inr?.compareAtMinor ?? row.compareAtCents,
    };
  });

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    priceCents: row.priceCents,
    compareAtCents: row.compareAtCents,
    badge: row.badge,
    status: row.status,
    categoryId: row.categoryId,
    imageUrl: row.images[0]?.url ?? "",
    optionGroups,
    optionDimensions,
    variants,
  };
}

export async function getAdminCategoryById(id: string) {
  return prisma.category.findFirst({
    where: { id, deletedAt: null },
    select: { id: true, name: true, slug: true },
  });
}

export async function getAdminCollectionById(id: string) {
  const row = await prisma.collection.findFirst({
    where: { id, deletedAt: null },
  });
  if (!row) {
    return null;
  }
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    status: row.status,
  };
}

export type AdminProductOption = {
  id: string;
  label: string;
  type: string;
  values: { id: string; value: string }[];
};

export async function listAdminOptions(): Promise<AdminProductOption[]> {
  const rows = await prisma.productOption.findMany({
    where: { productId: null },
    include: { values: { orderBy: { value: "asc" } } },
    orderBy: { label: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    label: row.label,
    type: row.type,
    values: row.values.map((value) => ({
      id: value.id,
      value: value.value,
    })),
  }));
}