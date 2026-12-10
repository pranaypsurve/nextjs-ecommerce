export type ProductBadge = "New" | "Sale";

export type ProductVariantOption = {
  optionTitle: string;
  value: string;
};

export type ProductVariant = {
  id: string;
  title: string;
  size: string;
  color: string;
  colorHex: string;
  stock: number;
  /** Resolved price in minor units for the active store region. */
  priceCents: number;
  compareAtCents?: number;
  options?: ProductVariantOption[];
  calculatedPrice?: {
    calculated_amount: number;
    currency_code: string;
    amount_minor: number;
  };
};

export type ProductOptionGroup = {
  id: string;
  title: string;
  values: { id: string; value: string }[];
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** Lowest variant price in store currency (for cards / “from” pricing). */
  priceCents: number;
  compareAtCents?: number;
  category: string;
  /** URL slug of the category (for /category/[slug] links). */
  categorySlug?: string;
  images: string[];
  badge?: ProductBadge;
  variants: ProductVariant[];
  /** Medusa per-product option definitions (when present). */
  optionGroups?: ProductOptionGroup[];
  /** Lowercase ISO currency for displayed prices (from region). */
  storeCurrencyCode?: string;
  inStock: boolean;
  createdAt: string;
};