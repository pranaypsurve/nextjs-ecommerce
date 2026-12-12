import { cache } from "react";

import { discountPercent } from "@/features/products/lib/catalog-query";
import {
  listRecentProducts,
  listStoreCategories,
} from "@/features/products/repositories/products";

function saleScore(priceCents: number, compareAt: number | undefined): number {
  if (compareAt == null || compareAt <= priceCents) {
    return 0;
  }
  return Math.round(((compareAt - priceCents) / compareAt) * 100);
}

/** One DB round-trip per request even when several home sections need the data. */
export const getHomeData = cache(async () => {
  const [products, categories] = await Promise.all([
    listRecentProducts(24),
    listStoreCategories(),
  ]);

  const inStock = products.filter((p) => p.inStock);

  const trending = [...inStock]
    .sort((a, b) => saleScore(b.priceCents, b.compareAtCents) - saleScore(a.priceCents, a.compareAtCents))
    .filter((p) => discountPercent(p) != null)
    .slice(0, 8);

  const newLaunched = inStock.slice(0, 8);

  const onSale = inStock
    .filter((p) => discountPercent(p) != null || p.badge === "Sale")
    .slice(0, 8);

  const sareeHighlight =
    categories.find((c) => c.slug.includes("saree")) ??
    categories.find((c) => c.name.toLowerCase().includes("saree")) ??
    categories[0];

  return {
    products,
    categories,
    trending,
    newLaunched,
    newArrivals: newLaunched.slice(0, 4),
    onSale,
    sareeHighlight,
  };
});