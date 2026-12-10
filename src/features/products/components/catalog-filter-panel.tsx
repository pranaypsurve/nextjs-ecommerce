import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  buildCatalogHref,
  type CatalogFilters,
} from "@/features/products/lib/catalog-query";
import type { StoreCategory } from "@/features/products/repositories/products";
import { cn } from "@/lib/utils";

type CatalogFilterPanelProps = {
  basePath: string;
  filters: CatalogFilters;
  categories: StoreCategory[];
  activeCategorySlug: string | null;
  priceHint: { min: number; max: number };
  /** Keeps ids unique when the panel renders twice (sidebar + sheet). */
  idPrefix: string;
};

export function CatalogFilterPanel({
  basePath,
  filters,
  categories,
  activeCategorySlug,
  priceHint,
  idPrefix,
}: CatalogFilterPanelProps) {
  const hasFilters =
    filters.min != null || filters.max != null || filters.inStock || filters.onSale;

  const carry = { q: filters.q, sort: filters.sort };

  return (
    <div className="space-y-8">
      <nav aria-label="Categories">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">
          Category
        </h2>
        <ul className="mt-3 space-y-1">
          <li>
            <Link
              href={buildCatalogHref("/products", carry)}
              aria-current={activeCategorySlug === null ? "page" : undefined}
              className={cn(
                "flex items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-secondary",
                activeCategorySlug === null && "bg-secondary font-medium",
              )}
            >
              All products
            </Link>
          </li>
          {categories.map((category) => {
            const active = category.slug === activeCategorySlug;
            return (
              <li key={category.id}>
                <Link
                  href={buildCatalogHref(`/category/${category.slug}`, carry)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-secondary",
                    active && "bg-secondary font-medium",
                  )}
                >
                  <span>{category.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {category.productCount}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <form method="get" action={basePath} className="space-y-6">
        {filters.q ? <input type="hidden" name="q" value={filters.q} /> : null}
        {filters.sort !== "featured" ? (
          <input type="hidden" name="sort" value={filters.sort} />
        ) : null}

        <fieldset>
          <legend className="text-sm font-semibold uppercase tracking-wider text-foreground">
            Price (₹)
          </legend>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor={`${idPrefix}-min`} className="text-xs text-muted-foreground">
                Min
              </Label>
              <Input
                id={`${idPrefix}-min`}
                name="min"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder={String(priceHint.min)}
                defaultValue={filters.min ?? ""}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`${idPrefix}-max`} className="text-xs text-muted-foreground">
                Max
              </Label>
              <Input
                id={`${idPrefix}-max`}
                name="max"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder={String(priceHint.max)}
                defaultValue={filters.max ?? ""}
              />
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold uppercase tracking-wider text-foreground">
            Availability
          </legend>
          <div className="mt-3 space-y-2.5">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                name="stock"
                value="1"
                defaultChecked={filters.inStock}
                className="size-4 rounded border-input accent-primary"
              />
              In stock only
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                name="sale"
                value="1"
                defaultChecked={filters.onSale}
                className="size-4 rounded border-input accent-primary"
              />
              On sale
            </label>
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <Button type="submit">Apply filters</Button>
          {hasFilters ? (
            <Button asChild variant="ghost" size="sm">
              <Link href={buildCatalogHref(basePath, carry)}>Clear filters</Link>
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
