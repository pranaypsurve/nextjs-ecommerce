import { cache } from "react";

import { discountPercent } from "@/features/products/lib/catalog-query";
import {
  listProducts,
  listStoreCategories,
} from "@/features/products/repositories/products";

/** One DB round-trip per request even when several home sections need the data. */
export const getHomeData = cache(async () => {
  const [products, categories] = await Promise.all([
    listProducts(),
    listStoreCategories(),
  ]);

  const inStock = products.filter((p) => p.inStock);
  const newArrivals = inStock.slice(0, 4);
  const onSale = inStock
    .filter((p) => discountPercent(p) != null || p.badge === "Sale")
    .slice(0, 4);

  return { products, categories, newArrivals, onSale };
});
