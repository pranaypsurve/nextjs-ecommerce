import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { StoreMain } from "@/components/store/store-chrome";
import { Skeleton } from "@/components/ui/skeleton";
import { CatalogView } from "@/features/products/components/catalog-view";
import {
  hasNonIndexableFilters,
  parseCatalogSearchParams,
  type RawSearchParams,
} from "@/features/products/lib/catalog-query";
import {
  getStoreCategoryBySlug,
  listStoreCategories,
} from "@/features/products/repositories/products";
import { DEFAULT_OG_IMAGE } from "@/lib/seo/default-metadata";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/site";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateStaticParams() {
  const categories = await listStoreCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getStoreCategoryBySlug(slug);
  if (!category) {
    return { title: "Category not found", robots: { index: false } };
  }

  const filters = parseCatalogSearchParams(await searchParams);
  const paged = filters.page > 1;
  const path = `/category/${category.slug}`;
  const title = paged ? `${category.name} – Page ${filters.page}` : category.name;
  const description = `Shop ${category.name.toLowerCase()} at ${SITE_NAME}. ${category.productCount} curated ${
    category.productCount === 1 ? "piece" : "pieces"
  } with free delivery over ₹999, secure checkout and easy returns.`;

  return {
    title,
    description,
    alternates: { canonical: paged ? `${path}?page=${filters.page}` : path },
    robots: hasNonIndexableFilters(filters) ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      title: `${title} · ${SITE_NAME}`,
      description,
      url: absoluteUrl(path),
      images: category.imageUrl
        ? [{ url: absoluteUrl(category.imageUrl), alt: category.name }]
        : [DEFAULT_OG_IMAGE],
    },
  };
}

function CategoryFallback() {
  return (
    <StoreMain tight>
      <Skeleton className="h-4 w-48" />
      <Skeleton className="mt-6 h-10 w-56" />
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[4/5] w-full rounded-xl" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    </StoreMain>
  );
}

async function CategoryPageContent({ params, searchParams }: CategoryPageProps) {
  const [{ slug }, raw] = await Promise.all([params, searchParams]);
  const category = await getStoreCategoryBySlug(slug);
  if (!category) {
    notFound();
  }
  return (
    <CatalogView
      basePath={`/category/${category.slug}`}
      category={category}
      searchParams={raw}
    />
  );
}

export default function CategoryPage(props: CategoryPageProps) {
  return (
    <Suspense fallback={<CategoryFallback />}>
      <CategoryPageContent {...props} />
    </Suspense>
  );
}
