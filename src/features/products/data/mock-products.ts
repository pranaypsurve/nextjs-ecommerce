import type { Product } from "@/features/products/types";

function withVariantPricing(
  items: Array<Omit<Product, "variants"> & { variants: Omit<Product["variants"][number], "title" | "priceCents">[] }>,
): Product[] {
  return items.map((product) => ({
    ...product,
    variants: product.variants.map((variant, index) => ({
      ...variant,
      title: "Default",
      priceCents: product.priceCents + index * 100,
    })),
  }));
}

export const MOCK_PRODUCTS: Product[] = withVariantPricing([
  {
    id: "prod_001",
    slug: "apex-runner-sneaker",
    name: "Apex Runner Sneaker",
    description:
      "Lightweight daily trainer with responsive foam and breathable knit upper. Built for all-day comfort.",
    priceCents: 12900,
    compareAtCents: 15900,
    category: "Footwear",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
      "https://images.unsplash.com/photo-1460353589841-61d577baed27?w=800&q=80",
    ],
    badge: "Sale",
    variants: [
      { id: "v1", size: "8", color: "Black", colorHex: "#171717", stock: 12 },
      { id: "v2", size: "9", color: "Black", colorHex: "#171717", stock: 8 },
      { id: "v3", size: "10", color: "White", colorHex: "#f5f5f5", stock: 5 },
    ],
    inStock: true,
    createdAt: "2026-01-12T10:00:00.000Z",
  },
  {
    id: "prod_002",
    slug: "meridian-wool-coat",
    name: "Meridian Wool Coat",
    description:
      "Tailored double-breasted silhouette in Italian merino blend. Fully lined for crisp cold-weather layering.",
    priceCents: 28900,
    category: "Outerwear",
    images: [
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=80",
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80",
    ],
    badge: "New",
    variants: [
      { id: "v4", size: "S", color: "Charcoal", colorHex: "#525252", stock: 6 },
      { id: "v5", size: "M", color: "Charcoal", colorHex: "#525252", stock: 4 },
      { id: "v6", size: "L", color: "Camel", colorHex: "#c4a574", stock: 3 },
    ],
    inStock: true,
    createdAt: "2026-02-01T10:00:00.000Z",
  },
  {
    id: "prod_003",
    slug: "lumen-ceramic-mug-set",
    name: "Lumen Ceramic Mug Set",
    description:
      "Set of two matte stoneware mugs with ergonomic handles. Microwave and dishwasher safe.",
    priceCents: 4200,
    category: "Home",
    images: [
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80",
    ],
    variants: [
      { id: "v7", size: "One Size", color: "Sand", colorHex: "#d6d3c4", stock: 30 },
      { id: "v8", size: "One Size", color: "Slate", colorHex: "#64748b", stock: 22 },
    ],
    inStock: true,
    createdAt: "2025-11-20T10:00:00.000Z",
  },
  {
    id: "prod_004",
    slug: "atlas-leather-backpack",
    name: "Atlas Leather Backpack",
    description:
      "Vegetable-tanned leather with padded laptop sleeve and hidden back pocket. Ages beautifully over time.",
    priceCents: 19800,
    compareAtCents: 22000,
    category: "Accessories",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
    ],
    badge: "Sale",
    variants: [
      { id: "v9", size: "One Size", color: "Brown", colorHex: "#78350f", stock: 9 },
    ],
    inStock: true,
    createdAt: "2025-10-05T10:00:00.000Z",
  },
  {
    id: "prod_005",
    slug: "nimbus-linen-shirt",
    name: "Nimbus Linen Shirt",
    description:
      "Relaxed fit shirt in premium European linen. Breathable weave for warm climates.",
    priceCents: 8900,
    category: "Apparel",
    images: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80",
    ],
    badge: "New",
    variants: [
      { id: "v10", size: "S", color: "Ivory", colorHex: "#fafaf9", stock: 11 },
      { id: "v11", size: "M", color: "Ivory", colorHex: "#fafaf9", stock: 14 },
      { id: "v12", size: "L", color: "Ocean", colorHex: "#0ea5e9", stock: 7 },
    ],
    inStock: true,
    createdAt: "2026-02-15T10:00:00.000Z",
  },
  {
    id: "prod_006",
    slug: "pulse-wireless-earbuds",
    name: "Pulse Wireless Earbuds",
    description:
      "Active noise cancellation with 32-hour total battery life. IPX4 sweat resistance for workouts.",
    priceCents: 14900,
    category: "Electronics",
    images: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80",
    ],
    variants: [
      { id: "v13", size: "One Size", color: "Midnight", colorHex: "#1e293b", stock: 0 },
    ],
    inStock: false,
    createdAt: "2025-09-10T10:00:00.000Z",
  },
  {
    id: "prod_007",
    slug: "ridge-titanium-watch",
    name: "Ridge Titanium Watch",
    description:
      "Minimalist analog with sapphire crystal and Japanese movement. 100m water resistance.",
    priceCents: 34900,
    category: "Accessories",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
    ],
    badge: "New",
    variants: [
      { id: "v14", size: "40mm", color: "Silver", colorHex: "#a8a29e", stock: 5 },
      { id: "v15", size: "42mm", color: "Graphite", colorHex: "#404040", stock: 4 },
    ],
    inStock: true,
    createdAt: "2026-01-28T10:00:00.000Z",
  },
  {
    id: "prod_008",
    slug: "harbor-organic-tee",
    name: "Harbor Organic Tee",
    description:
      "GOTS-certified organic cotton with garment-dyed finish. Pre-shrunk classic crew neck.",
    priceCents: 3800,
    category: "Apparel",
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
    ],
    variants: [
      { id: "v16", size: "S", color: "Forest", colorHex: "#166534", stock: 20 },
      { id: "v17", size: "M", color: "Forest", colorHex: "#166534", stock: 25 },
      { id: "v18", size: "L", color: "Rust", colorHex: "#c2410c", stock: 18 },
    ],
    inStock: true,
    createdAt: "2025-12-01T10:00:00.000Z",
  },
]);

export const CATEGORIES = [
  "All",
  ...Array.from(new Set(MOCK_PRODUCTS.map((p) => p.category))),
];