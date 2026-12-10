import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { POLICY_LINKS } from "@/features/account/content/legal-dummy";
import {
  listProductsForSitemap,
  listStoreCategories,
} from "@/features/products/repositories/products";
import { absoluteUrl } from "@/lib/seo/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Always reflect the live catalog (new/archived products) per request.
  await connection();

  const [products, categories] = await Promise.all([
    listProductsForSitemap(),
    listStoreCategories(),
  ]);

  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    {
      url: absoluteUrl("/products"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/faq"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: absoluteUrl("/policies"),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...POLICY_LINKS.map((policy) => ({
      url: absoluteUrl(`/policies/${policy.slug}`),
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: absoluteUrl(`/category/${category.slug}`),
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: absoluteUrl(`/products/${product.slug}`),
    lastModified: product.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticEntries, ...categoryEntries, ...productEntries];
}
