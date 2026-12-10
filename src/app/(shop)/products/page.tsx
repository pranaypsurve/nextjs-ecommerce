import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { StoreMain } from "@/components/store/store-chrome";
import { Skeleton } from "@/components/ui/skeleton";
import { CatalogView } from "@/features/products/components/catalog-view";
import {
  buildCatalogHref,
  hasNonIndexableFilters,
  parseCatalogSearchParams,
  type RawSearchParams,
} from "@/features/products/lib/catalog-query";
import { listStoreCategories } from "@/features/products/repositories/products";

type ProductsPageProps = {
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const filters = parseCatalogSearchParams(await searchParams);
  const noindex = hasNonIndexableFilters(filters);
  const paged = filters.page > 1;

  const title = filters.q
    ? `Search results for “${filters.q}”`
    : paged
      ? `All products – Page ${filters.page}`
      : "All products";

  return {
    title,
    description:
      "Browse the full Meridian collection — apparel, footwear, accessories and home essentials with free delivery over ₹999.",
    alternates: {
      canonical: paged ? `/products?page=${filters.page}` : "/products",
    },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

function CatalogFallback() {
  return (
    <StoreMain tight>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-6 h-10 w-64" />
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[4/5] w-full rounded-xl" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/4" />
          </div>
        ))}
      </div>
    </StoreMain>
  );
}

async function ProductsPageContent({ searchParams }: ProductsPageProps) {
  const raw = await searchParams;

  // Legacy `?category=Name` → canonical `/category/[slug]` (single URL per category).
  const legacyCategory = Array.isArray(raw.category) ? raw.category[0] : raw.category;
  if (legacyCategory) {
    const categories = await listStoreCategories();
    const match = categories.find(
      (c) => c.name.toLowerCase() === legacyCategory.toLowerCase(),
    );
    if (match) {
      permanentRedirect(
        buildCatalogHref(`/category/${match.slug}`, parseCatalogSearchParams(raw)),
      );
    }
  }

  return <CatalogView basePath="/products" category={null} searchParams={raw} />;
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <ProductsPageContent searchParams={searchParams} />
    </Suspense>
  );
}
