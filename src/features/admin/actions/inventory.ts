"use server";

import { revalidatePath } from "next/cache";

import { assertCsrfToken } from "@/lib/csrf";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { parseInrMajorToMinor } from "@/lib/money/parse-admin-price";
import {
  syncProductCatalogPrice,
  upsertVariantPriceFull,
} from "@/lib/money/variant-prices";

export async function updateVariantInventoryAction(
  formData: FormData,
): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());

  const variantId = formData.get("variantId")?.toString();
  const stockRaw = formData.get("stock")?.toString().trim();
  const priceRaw = formData.get("priceInrMinor")?.toString().trim();

  if (!variantId || stockRaw === undefined) {
    return;
  }

  const stock = Number.parseInt(stockRaw, 10);
  if (!Number.isFinite(stock) || stock < 0) {
    return;
  }

  const variant = await prisma.productVariant.update({
    where: { id: variantId },
    data: { stock },
    select: { productId: true },
  });

  if (priceRaw !== undefined && priceRaw !== "") {
    const priceInrMinor = parseInrMajorToMinor(priceRaw);
    if (priceInrMinor != null) {
      await upsertVariantPriceFull(prisma, variantId, "INR", priceInrMinor);
      await syncProductCatalogPrice(variant.productId);
    }
  }

  revalidatePath("/admin/inventory");
  revalidatePath("/admin/products");
  revalidatePath("/products");
}