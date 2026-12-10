import { STORE_CURRENCY } from "@/lib/money/constants";
import { prisma } from "@/lib/db/prisma";

export type InventoryRow = {
  variantId: string;
  productId: string;
  title: string;
  sku: string;
  variant: string;
  priceInrMinor: number;
  stockedQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockThreshold: number;
  productStatus: string;
};

const LOW_STOCK_THRESHOLD = 5;

export async function listInventoryRows(): Promise<InventoryRow[]> {
  const [variants, reservedByVariant] = await Promise.all([
    prisma.productVariant.findMany({
      where: {
        product: { deletedAt: null },
      },
      include: {
        product: { select: { id: true, name: true, status: true, priceCents: true } },
        prices: { where: { currencyCode: STORE_CURRENCY } },
      },
      orderBy: [{ product: { name: "asc" } }, { sku: "asc" }],
    }),
    prisma.cartItem.groupBy({
      by: ["variantId"],
      _sum: { quantity: true },
    }),
  ]);

  const reservedMap = new Map(
    reservedByVariant.map((row) => [
      row.variantId,
      row._sum.quantity ?? 0,
    ]),
  );

  return variants.map((variant) => {
    const reservedQuantity = reservedMap.get(variant.id) ?? 0;
    const stockedQuantity = variant.stock;
    const availableQuantity = Math.max(0, stockedQuantity - reservedQuantity);

    return {
      variantId: variant.id,
      productId: variant.product.id,
      title: variant.product.name,
      sku: variant.sku,
      variant: `${variant.color} / ${variant.size}`,
      priceInrMinor:
        variant.prices[0]?.amountMinor ?? variant.product.priceCents,
      stockedQuantity,
      reservedQuantity,
      availableQuantity,
      lowStockThreshold: LOW_STOCK_THRESHOLD,
      productStatus: variant.product.status,
    };
  });
}