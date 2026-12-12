import type { Product } from "@/features/products/types";

function withVariantPricing(
  items: Array<
    Omit<Product, "variants"> & {
      variants: Omit<Product["variants"][number], "title" | "priceCents">[];
    }
  >,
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

/** Women’s wear — naming & price bands inspired by Indian D2C (Sudathi / Padmora style). */
export const MOCK_PRODUCTS: Product[] = withVariantPricing([
  {
    id: "prod_001",
    slug: "amber-yellow-banarasi-silk-saree",
    name: "Amber Yellow Banarasi Silk Saree",
    description:
      "Woven Banarasi silk with zari border and matching blouse piece. Rich drape for poojas, receptions and festive gatherings.",
    priceCents: 79900,
    compareAtCents: 220900,
    category: "Sarees",
    images: ["/products/amber-yellow-banarasi-silk-saree.jpg"],
    badge: "Sale",
    variants: [
      { id: "v1", size: "Free Size", color: "Amber", colorHex: "#f59e0b", stock: 18 },
    ],
    inStock: true,
    createdAt: "2026-02-18T10:00:00.000Z",
  },
  {
    id: "prod_002",
    slug: "maroon-silk-woven-banarasi-saree",
    name: "Maroon Silk Woven Banarasi Saree",
    description:
      "Classic maroon body with contrast woven motifs. Soft silk feel with a structured fall.",
    priceCents: 59900,
    compareAtCents: 192400,
    category: "Sarees",
    images: ["/products/maroon-silk-woven-banarasi-saree.jpg"],
    badge: "Sale",
    variants: [
      { id: "v2", size: "Free Size", color: "Maroon", colorHex: "#7f1d1d", stock: 24 },
    ],
    inStock: true,
    createdAt: "2026-02-10T10:00:00.000Z",
  },
  {
    id: "prod_003",
    slug: "brown-silk-woven-banarasi-saree",
    name: "Brown Silk Woven Banarasi Saree",
    description:
      "Earth-toned Banarasi weave with delicate zari lines — elegant for day functions.",
    priceCents: 69900,
    compareAtCents: 236700,
    category: "Sarees",
    images: ["/products/brown-silk-woven-banarasi-saree.jpg"],
    badge: "Sale",
    variants: [
      { id: "v3", size: "Free Size", color: "Brown", colorHex: "#78350f", stock: 15 },
    ],
    inStock: true,
    createdAt: "2026-01-28T10:00:00.000Z",
  },
  {
    id: "prod_004",
    slug: "rani-pink-banarasi-silk-saree",
    name: "Rani Pink Silk Woven Banarasi Saree",
    description:
      "Vibrant rani pink with traditional booti work. Includes unstitched blouse fabric.",
    priceCents: 79900,
    compareAtCents: 222900,
    category: "Sarees",
    images: ["/products/rani-pink-banarasi-silk-saree.jpg"],
    badge: "Sale",
    variants: [
      { id: "v4", size: "Free Size", color: "Rani Pink", colorHex: "#db2777", stock: 12 },
    ],
    inStock: true,
    createdAt: "2026-02-01T10:00:00.000Z",
  },
  {
    id: "prod_005",
    slug: "pink-silk-woven-kanjivaram-saree",
    name: "Pink Silk Woven Kanjivaram Saree",
    description:
      "Temple-border Kanjivaram-inspired saree with contrast pallu. A statement festive drape.",
    priceCents: 219900,
    compareAtCents: 737600,
    category: "Sarees",
    images: ["/products/pink-silk-woven-kanjivaram-saree.jpg"],
    badge: "Sale",
    variants: [
      { id: "v5", size: "Free Size", color: "Pink", colorHex: "#ec4899", stock: 8 },
    ],
    inStock: true,
    createdAt: "2025-12-15T10:00:00.000Z",
  },
  {
    id: "prod_006",
    slug: "red-silk-woven-patola-saree",
    name: "Red Silk Woven Patola Saree",
    description:
      "Geometric Patola-inspired weave in jewel red. Lightweight for long celebration days.",
    priceCents: 89900,
    compareAtCents: 239100,
    category: "Sarees",
    images: ["/products/red-silk-woven-patola-saree.jpg"],
    badge: "Sale",
    variants: [
      { id: "v6", size: "Free Size", color: "Red", colorHex: "#dc2626", stock: 10 },
    ],
    inStock: true,
    createdAt: "2026-01-12T10:00:00.000Z",
  },
  {
    id: "prod_007",
    slug: "orange-organza-ghungroo-saree",
    name: "Orange Organza Ghungroo Saree",
    description:
      "Sheer organza with embellished ghungroo detailing along the border. Viral-ready festive look.",
    priceCents: 199900,
    compareAtCents: 695600,
    category: "Sarees",
    images: ["/products/orange-organza-ghungroo-saree.jpg"],
    badge: "New",
    variants: [
      { id: "v7", size: "Free Size", color: "Orange", colorHex: "#ea580c", stock: 6 },
    ],
    inStock: true,
    createdAt: "2026-02-22T10:00:00.000Z",
  },
  {
    id: "prod_008",
    slug: "pista-green-banarasi-saree",
    name: "Pista Green Silk Woven Banarasi Saree",
    description:
      "Fresh pista green silk with woven zari — perfect for haldi and daytime weddings.",
    priceCents: 69900,
    compareAtCents: 241000,
    category: "Sarees",
    images: ["/products/pista-green-banarasi-saree.jpg"],
    badge: "Sale",
    variants: [
      { id: "v8", size: "Free Size", color: "Pista", colorHex: "#84cc16", stock: 14 },
    ],
    inStock: true,
    createdAt: "2026-02-05T10:00:00.000Z",
  },
  {
    id: "prod_009",
    slug: "royal-purple-kurta-set-dupatta",
    name: "Royal Purple Vichitra Silk Kurta Set With Dupatta",
    description:
      "A-line kurta with embroidery, matching bottom and dupatta. Ready-to-wear festive set.",
    priceCents: 169900,
    compareAtCents: 529700,
    category: "Kurti Sets",
    images: ["/products/royal-purple-kurta-set-dupatta.jpg"],
    badge: "New",
    variants: [
      { id: "v9", size: "M", color: "Purple", colorHex: "#7c3aed", stock: 9 },
      { id: "v10", size: "L", color: "Purple", colorHex: "#7c3aed", stock: 7 },
      { id: "v11", size: "XL", color: "Purple", colorHex: "#7c3aed", stock: 5 },
    ],
    inStock: true,
    createdAt: "2026-02-20T10:00:00.000Z",
  },
  {
    id: "prod_010",
    slug: "navy-printed-kurta-set-dupatta",
    name: "Navy Blue Printed Straight Kurta Set With Dupatta",
    description:
      "Printed rayon slub kurta with palazzo and chiffon dupatta — easy office-to-evening set.",
    priceCents: 139900,
    compareAtCents: 507600,
    category: "Kurti Sets",
    images: ["/products/navy-printed-kurta-set-dupatta.jpg"],
    badge: "Sale",
    variants: [
      { id: "v12", size: "M", color: "Navy", colorHex: "#1e3a8a", stock: 11 },
      { id: "v13", size: "L", color: "Navy", colorHex: "#1e3a8a", stock: 8 },
    ],
    inStock: true,
    createdAt: "2026-01-30T10:00:00.000Z",
  },
  {
    id: "prod_011",
    slug: "rust-orange-kurta-set-dupatta",
    name: "Rust Orange Embroidery Kurta Set With Dupatta",
    description:
      "Embroidered kurta set in warm rust — ideal for family functions and festive brunches.",
    priceCents: 169900,
    compareAtCents: 529700,
    category: "Kurti Sets",
    images: ["/products/rust-orange-kurta-set-dupatta.jpg"],
    badge: "New",
    variants: [
      { id: "v14", size: "M", color: "Rust", colorHex: "#c2410c", stock: 6 },
      { id: "v15", size: "L", color: "Rust", colorHex: "#c2410c", stock: 6 },
    ],
    inStock: true,
    createdAt: "2026-02-12T10:00:00.000Z",
  },
  {
    id: "prod_012",
    slug: "dusty-mauve-cotton-kurta-set",
    name: "Dusty Mauve Cotton Kurta Set With Dupatta",
    description:
      "Breathable cotton kurta set with woven texture. Comfortable for long pooja days.",
    priceCents: 169900,
    compareAtCents: 581800,
    category: "Kurti Sets",
    images: ["/products/dusty-mauve-cotton-kurta-set.jpg"],
    badge: "Sale",
    variants: [
      { id: "v16", size: "S", color: "Mauve", colorHex: "#a78bfa", stock: 8 },
      { id: "v17", size: "M", color: "Mauve", colorHex: "#a78bfa", stock: 10 },
    ],
    inStock: true,
    createdAt: "2025-11-20T10:00:00.000Z",
  },
  {
    id: "prod_013",
    slug: "chandni-cotton-kurti",
    name: "Chandni Cotton Kurti",
    description:
      "Everyday cotton kurti with subtle neck detail. Pairs with leggings or palazzos.",
    priceCents: 89900,
    category: "Kurtis",
    images: ["/products/chandni-cotton-kurti.jpg"],
    badge: "New",
    variants: [
      { id: "v18", size: "M", color: "Ivory", colorHex: "#fafaf9", stock: 20 },
      { id: "v19", size: "L", color: "Ivory", colorHex: "#fafaf9", stock: 16 },
    ],
    inStock: true,
    createdAt: "2026-02-08T10:00:00.000Z",
  },
  {
    id: "prod_014",
    slug: "anokhi-block-print-kurti",
    name: "Anokhi Block Print Kurti",
    description:
      "Soft cotton with artisan block-print motif. A Padmora-style everyday essential.",
    priceCents: 99900,
    compareAtCents: 149900,
    category: "Kurtis",
    images: ["/products/anokhi-block-print-kurti.jpg"],
    badge: "Sale",
    variants: [
      { id: "v20", size: "M", color: "Indigo", colorHex: "#4338ca", stock: 14 },
      { id: "v21", size: "XL", color: "Mustard", colorHex: "#ca8a04", stock: 9 },
    ],
    inStock: true,
    createdAt: "2026-01-18T10:00:00.000Z",
  },
  {
    id: "prod_015",
    slug: "jamuni-chiffon-dupatta",
    name: "Jamuni Chiffon Dupatta",
    description:
      "Light chiffon dupatta with tassel trim — layer over sarees and kurta sets.",
    priceCents: 49900,
    category: "Dupattas & Stoles",
    images: ["/products/jamuni-chiffon-dupatta.jpg"],
    variants: [
      { id: "v22", size: "Free Size", color: "Jamuni", colorHex: "#5b21b6", stock: 30 },
    ],
    inStock: true,
    createdAt: "2025-10-05T10:00:00.000Z",
  },
  {
    id: "prod_016",
    slug: "golden-zari-stole",
    name: "Golden Zari Stole",
    description:
      "Subtle zari weave stole for poojas and evening wear. Pairs with solid kurtis.",
    priceCents: 79900,
    category: "Dupattas & Stoles",
    images: ["/products/golden-zari-stole.jpg"],
    variants: [
      { id: "v23", size: "Free Size", color: "Gold", colorHex: "#eab308", stock: 0 },
    ],
    inStock: false,
    createdAt: "2025-08-22T10:00:00.000Z",
  },
]);

export const CATEGORIES = [
  "All",
  ...Array.from(new Set(MOCK_PRODUCTS.map((p) => p.category))),
];