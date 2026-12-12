import Link from "next/link";
import { X } from "lucide-react";

import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { StoreMain, storeBody } from "@/components/store/store-chrome";
import { CatalogFilterPanel } from "@/features/products/components/catalog-filter-panel";
import { CatalogPagination } from "@/features/products/components/catalog-pagination";
import { CatalogSortSelect } from "@/features/products/components/catalog-sort-select";
import { MobileFilterSheet } from "@/features/products/components/mobile-filter-sheet";
import { ProductGrid } from "@/features/products/components/product-grid";
import {
  activeFilterChips,
  applyCatalogFilters,
  buildCatalogHref,
  paginate,
  parseCatalogSearchParams,
  SORT_LABELS,
  type RawSearchParams,
} from "@/features/products/lib/catalog-query";
import {
  listProducts,
  listStoreCategories,
  type StoreCategory,
} from "@/features/products/repositories/products";
import { JsonLd } from "@/lib/seo/json-ld";
import { SITE_NAME } from "@/lib/seo/site";
import { itemListJsonLd } from "@/lib/seo/structured-data";
import { cn, formatCurrency } from "@/lib/utils";
import type { SortOption } from "@/types";

type CatalogViewProps = {
  basePath: string;
  category: StoreCategory | null;
  searchParams: RawSearchParams;
};

export async function CatalogView({
  basePath,
  category,
  searchParams,
}: CatalogViewProps) {
  const filters = parseCatalogSearchParams(searchParams);
  const [allProducts, categories] = await Promise.all([
    listProducts(),
    listStoreCategories(),
  ]);

  const scoped = category
    ? allProducts.filter((p) => p.category === category.name)
    : allProducts;
  const filtered = applyCatalogFilters(scoped, filters);
  const { items, page, totalPages, total } = paginate(filtered, filters.page);

  const prices = scoped.map((p) => p.priceCents / 100);
  const priceHint = {
    min: prices.length ? Math.floor(Math.min(...prices)) : 0,
    max: prices.length ? Math.ceil(Math.max(...prices)) : 0,
  };

  const chips = activeFilterChips(basePath, filters, (major) =>
    formatCurrency(major * 100),
  );
  const activeCount = chips.filter((c) => c.key !== "q").length;

  const title = filters.q
    ? `Results for “${filters.q}”`
    : (category?.name ?? "All products");

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Products", href: "/products" },
    ...(category ? [{ name: category.name, href: `/category/${category.slug}` }] : []),
  ];

  const sortOptions = (Object.keys(SORT_LABELS) as SortOption[]).map((value) => ({
    value,
    label: SORT_LABELS[value],
    href: buildCatalogHref(basePath, { ...filters, sort: value, page: 1 }),
  }));

  const panel = (idPrefix: string) => (
    <CatalogFilterPanel
      basePath={basePath}
      filters={filters}
      categories={categories}
      activeCategorySlug={category?.slug ?? null}
      priceHint={priceHint}
      idPrefix={idPrefix}
    />
  );

  return (
    <StoreMain tight>
      <JsonLd
        data={itemListJsonLd(
          title,
          items.map((p) => ({ slug: p.slug, name: p.name })),
        )}
      />
      <Breadcrumbs items={crumbs} />

      <header className="mb-6 mt-4 sm:mb-8">
        <h1 className="font-display text-3xl tracking-tight sm:text-4xl">{title}</h1>
        {!filters.q ? (
          <p className={cn(storeBody, "mt-2 max-w-2xl")}>
            {category
              ? `Shop ${category.name.toLowerCase()} from ${SITE_NAME} — women’s styles with free delivery over ₹999 and easy returns.`
              : "Our full women’s edit in one place. Filter by category, price and availability to find your fit."}
          </p>
        ) : null}
      </header>

      {/* Category quick links (scrollable on mobile) */}
      <nav aria-label="Browse categories" className="-mx-4 mb-6 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
          <li>
            <Link
              href="/products"
              aria-current={!category ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center rounded-full border px-4 text-sm transition-colors",
                !category
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-secondary",
              )}
            >
              All
            </Link>
          </li>
          {categories.map((c) => {
            const active = c.slug === category?.slug;
            return (
              <li key={c.id}>
                <Link
                  href={`/category/${c.slug}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 items-center rounded-full border px-4 text-sm transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:bg-secondary",
                  )}
                >
                  {c.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24">{panel("side")}</div>
        </aside>

        <section aria-label="Product results" className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {total} {total === 1 ? "product" : "products"}
            </p>
            <div className="flex items-center gap-3">
              <MobileFilterSheet activeCount={activeCount}>
                {panel("sheet")}
              </MobileFilterSheet>
              <CatalogSortSelect options={sortOptions} current={filters.sort} />
            </div>
          </div>

          {chips.length > 0 ? (
            <ul className="mb-5 flex flex-wrap items-center gap-2" aria-label="Active filters">
              {chips.map((chip) => (
                <li key={chip.key}>
                  <Link
                    href={chip.href}
                    className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium hover:bg-secondary/70"
                    aria-label={`Remove filter ${chip.label}`}
                  >
                    {chip.label}
                    <X className="size-3" aria-hidden />
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={buildCatalogHref(basePath, {})}
                  className="text-xs text-muted-foreground underline-offset-4 hover:underline"
                >
                  Clear all
                </Link>
              </li>
            </ul>
          ) : null}

          <ProductGrid products={items} priorityCount={4} />

          <CatalogPagination
            page={page}
            totalPages={totalPages}
            hrefForPage={(p) => buildCatalogHref(basePath, { ...filters, page: p })}
          />
        </section>
      </div>
    </StoreMain>
  );
}
