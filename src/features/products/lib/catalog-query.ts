import type { Product } from "@/features/products/types";
import type { SortOption } from "@/types";

export const CATALOG_PAGE_SIZE = 12;

export const SORT_LABELS: Record<SortOption, string> = {
  featured: "Featured",
  newest: "Newest",
  "price-asc": "Price: Low to high",
  "price-desc": "Price: High to low",
};

export type CatalogFilters = {
  q: string;
  sort: SortOption;
  /** Price bounds in major units (₹) for readable URLs. */
  min: number | null;
  max: number | null;
  inStock: boolean;
  onSale: boolean;
  page: number;
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePositiveNumber(value: string | undefined): number | null {
  if (!value) {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

function isSortOption(value: string | undefined): value is SortOption {
  return (
    value === "featured" ||
    value === "newest" ||
    value === "price-asc" ||
    value === "price-desc"
  );
}

export function parseCatalogSearchParams(raw: RawSearchParams): CatalogFilters {
  const sortRaw = first(raw.sort);
  const pageRaw = Number(first(raw.page));
  return {
    q: (first(raw.q) ?? "").trim().slice(0, 80),
    sort: isSortOption(sortRaw) ? sortRaw : "featured",
    min: parsePositiveNumber(first(raw.min)),
    max: parsePositiveNumber(first(raw.max)),
    inStock: first(raw.stock) === "1",
    onSale: first(raw.sale) === "1",
    page: Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1,
  };
}

function isOnSale(product: Product): boolean {
  return (
    product.badge === "Sale" ||
    (product.compareAtCents != null && product.compareAtCents > product.priceCents)
  );
}

export function applyCatalogFilters(
  products: Product[],
  filters: CatalogFilters,
): Product[] {
  const tokens = filters.q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  let list = products.filter((product) => {
    if (tokens.length > 0) {
      const haystack =
        `${product.name} ${product.category} ${product.description}`.toLowerCase();
      if (!tokens.every((token) => haystack.includes(token))) {
        return false;
      }
    }
    const priceMajor = product.priceCents / 100;
    if (filters.min != null && priceMajor < filters.min) {
      return false;
    }
    if (filters.max != null && priceMajor > filters.max) {
      return false;
    }
    if (filters.inStock && !product.inStock) {
      return false;
    }
    if (filters.onSale && !isOnSale(product)) {
      return false;
    }
    return true;
  });

  switch (filters.sort) {
    case "price-asc":
      list = [...list].sort((a, b) => a.priceCents - b.priceCents);
      break;
    case "price-desc":
      list = [...list].sort((a, b) => b.priceCents - a.priceCents);
      break;
    case "newest":
      list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    default:
      break;
  }

  return list;
}

export function paginate<T>(items: T[], page: number, pageSize = CATALOG_PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    totalPages,
    total: items.length,
  };
}

/** Filters that make a URL a thin/duplicate variant: never index these. */
export function hasNonIndexableFilters(filters: CatalogFilters): boolean {
  return (
    filters.q.length > 0 ||
    filters.sort !== "featured" ||
    filters.min != null ||
    filters.max != null ||
    filters.inStock ||
    filters.onSale
  );
}

export function buildCatalogHref(
  basePath: string,
  filters: Partial<CatalogFilters>,
): string {
  const params = new URLSearchParams();
  if (filters.q) {
    params.set("q", filters.q);
  }
  if (filters.sort && filters.sort !== "featured") {
    params.set("sort", filters.sort);
  }
  if (filters.min != null) {
    params.set("min", String(filters.min));
  }
  if (filters.max != null) {
    params.set("max", String(filters.max));
  }
  if (filters.inStock) {
    params.set("stock", "1");
  }
  if (filters.onSale) {
    params.set("sale", "1");
  }
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export type ActiveFilterChip = { key: string; label: string; href: string };

export function activeFilterChips(
  basePath: string,
  filters: CatalogFilters,
  formatPrice: (major: number) => string,
): ActiveFilterChip[] {
  const without = (patch: Partial<CatalogFilters>) =>
    buildCatalogHref(basePath, { ...filters, ...patch, page: 1 });

  const chips: ActiveFilterChip[] = [];
  if (filters.q) {
    chips.push({ key: "q", label: `“${filters.q}”`, href: without({ q: "" }) });
  }
  if (filters.min != null || filters.max != null) {
    const label =
      filters.min != null && filters.max != null
        ? `${formatPrice(filters.min)} – ${formatPrice(filters.max)}`
        : filters.min != null
          ? `From ${formatPrice(filters.min)}`
          : `Up to ${formatPrice(filters.max!)}`;
    chips.push({ key: "price", label, href: without({ min: null, max: null }) });
  }
  if (filters.inStock) {
    chips.push({ key: "stock", label: "In stock", href: without({ inStock: false }) });
  }
  if (filters.onSale) {
    chips.push({ key: "sale", label: "On sale", href: without({ onSale: false }) });
  }
  return chips;
}

export function discountPercent(product: {
  priceCents: number;
  compareAtCents?: number;
}): number | null {
  if (!product.compareAtCents || product.compareAtCents <= product.priceCents) {
    return null;
  }
  return Math.round(
    ((product.compareAtCents - product.priceCents) / product.compareAtCents) * 100,
  );
}
