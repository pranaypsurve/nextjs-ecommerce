"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { assertCsrfToken } from "@/lib/csrf";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  parseInrMajorToMinor,
  parseUsdMajorToMinor,
} from "@/lib/money/parse-admin-price";
import {
  syncProductCatalogPrice,
  upsertVariantPriceFull,
} from "@/lib/money/variant-prices";
import {
  createProductVariantOnProduct,
  CreateVariantError,
} from "@/lib/commerce/create-product-variant";
import { publishProduct } from "@/lib/commerce/publish-product";
import { publishProductSchema } from "@/lib/commerce/types";
import type { ProductBadge, Prisma, PublishStatus } from "@prisma/client";

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, "-");
}

async function createNewVariantsFromForm(
  tx: Prisma.TransactionClient,
  productId: string,
  formData: FormData,
  compareAtCents: number | null,
): Promise<void> {
  const keysRaw = formData.get("newVariantKeys")?.toString().trim() ?? "";
  const keys = keysRaw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (keys.length === 0) {
    return;
  }

  const [assignments, owned] = await Promise.all([
    tx.productOptionAssignment.findMany({
      where: { productId },
      select: { optionId: true },
    }),
    tx.productOption.findMany({
      where: { productId },
      select: { id: true },
    }),
  ]);
  const optionIds = [
    ...new Set([
      ...owned.map((o) => o.id),
      ...assignments.map((a) => a.optionId),
    ]),
  ];

  for (const key of keys) {
    const title = formData.get(`new_${key}_title`)?.toString().trim();
    const sku = formData.get(`new_${key}_sku`)?.toString().trim();
    const stockRaw = formData.get(`new_${key}_stock`)?.toString().trim();
    const priceInrRaw = formData.get(`new_${key}_price_inr`)?.toString().trim();
    const priceUsdRaw = formData.get(`new_${key}_price_usd`)?.toString().trim();
    if (!title || !sku || !stockRaw || !priceInrRaw) {
      continue;
    }

    const stock = Number.parseInt(stockRaw, 10);
    const priceInrMinor = parseInrMajorToMinor(priceInrRaw);
    if (!Number.isFinite(stock) || stock < 0 || priceInrMinor === null) {
      continue;
    }
    const priceUsdMinor = parseUsdMajorToMinor(priceUsdRaw);

    const optionValueIds =
      optionIds.length > 0
        ? optionIds
            .map((optionId) =>
              formData.get(`new_${key}_opt_${optionId}`)?.toString().trim(),
            )
            .filter((value): value is string => Boolean(value))
        : [];

    if (optionIds.length > 0 && optionValueIds.length !== optionIds.length) {
      continue;
    }

    const size = formData.get(`new_${key}_size`)?.toString().trim();
    const color = formData.get(`new_${key}_color`)?.toString().trim();

    try {
      await createProductVariantOnProduct(tx, {
        productId,
        title,
        sku,
        stock,
        priceInrMinor,
        priceUsdMinor,
        compareAtInrMinor:
          compareAtCents != null && optionValueIds.length === 0
            ? compareAtCents
            : null,
        optionValueIds,
        size: size || undefined,
        color: color || undefined,
      });
    } catch (error) {
      if (error instanceof CreateVariantError) {
        continue;
      }
      throw error;
    }
  }
}

function parseProductBadge(raw: string | undefined | null): ProductBadge | null {
  if (raw === "NEW" || raw === "SALE") {
    return raw;
  }
  return null;
}

function parseOptionalCompareAtMinor(raw: string | undefined | null): number | null {
  return parseInrMajorToMinor(raw);
}

export async function createProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());

  const publishPayloadRaw = formData.get("publishPayload")?.toString().trim();
  if (publishPayloadRaw) {
    const categoryId = formData.get("categoryId")?.toString().trim() || null;
    const imageUrl = formData.get("imageUrl")?.toString().trim();
    const badge = parseProductBadge(formData.get("badge")?.toString());
    const compareAtCents = parseOptionalCompareAtMinor(
      formData.get("compareAtCents")?.toString(),
    );
    let parsed: unknown;
    try {
      parsed = JSON.parse(publishPayloadRaw);
    } catch {
      return;
    }
    const payload = publishProductSchema.safeParse(parsed);
    if (!payload.success) {
      return;
    }
    const product = await publishProduct({
      ...payload.data,
      categoryId,
      badge,
      imageUrl: imageUrl || "/products/placeholder.svg",
    });
    if (compareAtCents != null) {
      await prisma.product.update({
        where: { id: product.id },
        data: { compareAtCents },
      });
    }
    revalidatePath("/admin/products");
    revalidatePath("/products");
    revalidatePath("/admin/inventory");
    redirect("/admin/products");
  }
}

export async function updateProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());

  const id = formData.get("id")?.toString();
  const name = formData.get("name")?.toString().trim();
  const slugInput = formData.get("slug")?.toString().trim();
  const description = formData.get("description")?.toString().trim() ?? "";
  const status = formData.get("status")?.toString().trim() as
    | PublishStatus
    | undefined;
  const categoryId = formData.get("categoryId")?.toString().trim() || null;
  const imageUrl = formData.get("imageUrl")?.toString().trim();
  const badge = parseProductBadge(formData.get("badge")?.toString());
  const compareAtCents = parseOptionalCompareAtMinor(
    formData.get("compareAtCents")?.toString(),
  );
  const variantIdsRaw = formData.get("variantIds")?.toString().trim() ?? "";

  if (!id || !name || !status) {
    return;
  }

  const slug = slugInput ? slugify(slugInput) : slugify(name);
  const variantIds = variantIdsRaw
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const existingVariants = await prisma.productVariant.findMany({
    where: { productId: id, id: { in: variantIds } },
    select: { id: true },
  });
  const allowedIds = new Set(existingVariants.map((v) => v.id));

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: {
        name,
        slug,
        description,
        badge,
        status,
        categoryId: categoryId || null,
      },
    });

    for (const variantId of variantIds) {
      if (!allowedIds.has(variantId)) {
        continue;
      }
      const title = formData.get(`v_${variantId}_title`)?.toString().trim();
      const sku = formData.get(`v_${variantId}_sku`)?.toString().trim();
      const stockRaw = formData.get(`v_${variantId}_stock`)?.toString().trim();
      const priceInrRaw = formData
        .get(`v_${variantId}_price_inr`)
        ?.toString()
        .trim();
      const priceUsdRaw = formData
        .get(`v_${variantId}_price_usd`)
        ?.toString()
        .trim();

      if (!title || !sku || stockRaw === undefined || !priceInrRaw) {
        continue;
      }

      const stock = Number.parseInt(stockRaw, 10);
      const priceInrMinor = parseInrMajorToMinor(priceInrRaw);
      if (!Number.isFinite(stock) || stock < 0 || priceInrMinor === null) {
        continue;
      }

      const skuOwner = await tx.productVariant.findUnique({
        where: { sku },
        select: { id: true },
      });
      if (skuOwner && skuOwner.id !== variantId) {
        continue;
      }

      await tx.productVariant.update({
        where: { id: variantId },
        data: { title, sku, stock },
      });

      const isFirstVariant =
        variantIds.length === 1 || variantIds[0] === variantId;
      await upsertVariantPriceFull(
        tx,
        variantId,
        "INR",
        priceInrMinor,
        isFirstVariant ? compareAtCents : null,
      );

      const priceUsdMinor = parseUsdMajorToMinor(priceUsdRaw);
      if (priceUsdMinor != null) {
        await upsertVariantPriceFull(tx, variantId, "USD", priceUsdMinor);
      }
    }

    await createNewVariantsFromForm(tx, id, formData, compareAtCents);

    await syncProductCatalogPrice(id, tx);
  });

  if (imageUrl) {
    const existing = await prisma.productImage.findFirst({
      where: { productId: id },
      orderBy: { sortOrder: "asc" },
    });
    if (existing) {
      await prisma.productImage.update({
        where: { id: existing.id },
        data: { url: imageUrl },
      });
    } else {
      await prisma.productImage.create({
        data: { productId: id, url: imageUrl, sortOrder: 0 },
      });
    }
  }

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}/edit`);
  revalidatePath("/admin/inventory");
  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
  redirect(`/admin/products/${id}/edit`);
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const id = formData.get("id")?.toString();
  if (!id) {
    return;
  }
  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date(), status: "ARCHIVED" },
  });
  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function createCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const name = formData.get("name")?.toString().trim();
  if (!name) {
    return;
  }
  await prisma.category.create({
    data: { name, slug: slugify(name) },
  });
  revalidatePath("/admin/categories");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const id = formData.get("id")?.toString();
  if (!id) {
    return;
  }
  await prisma.category.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  revalidatePath("/admin/categories");
}

export async function updateCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const id = formData.get("id")?.toString();
  const name = formData.get("name")?.toString().trim();
  if (!id || !name) {
    return;
  }
  await prisma.category.update({
    where: { id },
    data: { name, slug: slugify(name) },
  });
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function createCollectionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const name = formData.get("name")?.toString().trim();
  if (!name) {
    return;
  }
  await prisma.collection.create({
    data: {
      name,
      handle: slugify(name),
      status: "DRAFT",
    },
  });
  revalidatePath("/admin/collections");
}

export async function deleteCollectionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const id = formData.get("id")?.toString();
  if (!id) {
    return;
  }
  await prisma.collection.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  revalidatePath("/admin/collections");
}

export async function updateCollectionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const id = formData.get("id")?.toString();
  const name = formData.get("name")?.toString().trim();
  const status = formData.get("status")?.toString() as PublishStatus | undefined;
  if (!id || !name || !status) {
    return;
  }
  await prisma.collection.update({
    where: { id },
    data: { name, handle: slugify(name), status },
  });
  revalidatePath("/admin/collections");
  redirect("/admin/collections");
}

export async function createOptionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const label = formData.get("label")?.toString().trim();
  const type = formData.get("type")?.toString().trim();
  const value = formData.get("value")?.toString().trim();
  if (!label || !type || !value) {
    return;
  }

  const existing = await prisma.productOption.findFirst({
    where: { label, type },
  });
  const option =
    existing ??
    (await prisma.productOption.create({
      data: { label, type },
    }));

  await prisma.productOptionValue.create({
    data: { optionId: option.id, value },
  });
  revalidatePath("/admin/product-options");
}
