import { CATEGORIES, MOCK_PRODUCTS } from "@/features/products/data/mock-products";
import type {
  AdminCategory,
  AdminCollection,
  AdminCustomer,
  AdminOptionValue,
  AdminOrder,
  InventoryRow,
} from "@/features/admin/types";

export const MOCK_ORDERS: AdminOrder[] = [
  {
    id: "",
    orderNumber: "ORD-2026-A1B2C3",
    customerName: "Priya Sharma",
    email: "priya.sharma@example.com",
    totalCents: 579800,
    status: "confirmed",
    placedAt: "2026-03-28T14:22:00.000Z",
    itemCount: 2,
  },
  {
    id: "",
    orderNumber: "ORD-2026-D4E5F6",
    customerName: "Ananya Reddy",
    email: "ananya.reddy@example.com",
    totalCents: 129900,
    status: "delivered",
    placedAt: "2026-03-27T09:10:00.000Z",
    itemCount: 1,
  },
  {
    id: "",
    orderNumber: "ORD-2026-G7H8J9",
    customerName: "Kavya Menon",
    email: "kavya.menon@example.com",
    totalCents: 1049700,
    status: "pending",
    placedAt: "2026-03-26T18:45:00.000Z",
    itemCount: 3,
  },
  {
    id: "",
    orderNumber: "ORD-2026-K2L3M4",
    customerName: "Ritu Patel",
    email: "ritu.patel@example.com",
    totalCents: 89900,
    status: "cancelled",
    placedAt: "2026-03-25T11:02:00.000Z",
    itemCount: 1,
  },
];

export const MOCK_CUSTOMERS: AdminCustomer[] = [
  {
    id: "cus_001",
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    ordersCount: 4,
    totalSpentCents: 324500,
    joinedAt: "2025-08-12T00:00:00.000Z",
  },
  {
    id: "cus_002",
    name: "Ananya Reddy",
    email: "ananya.reddy@example.com",
    ordersCount: 2,
    totalSpentCents: 189700,
    joinedAt: "2025-11-03T00:00:00.000Z",
  },
  {
    id: "cus_003",
    name: "Kavya Menon",
    email: "kavya.menon@example.com",
    ordersCount: 6,
    totalSpentCents: 612800,
    joinedAt: "2025-06-20T00:00:00.000Z",
  },
  {
    id: "cus_004",
    name: "Ritu Patel",
    email: "ritu.patel@example.com",
    ordersCount: 1,
    totalSpentCents: 89900,
    joinedAt: "2026-02-14T00:00:00.000Z",
  },
];

export const MOCK_COLLECTIONS: AdminCollection[] = [
  {
    id: "col_01",
    name: "Festive Edit",
    handle: "festive-edit",
    productCount: 8,
    status: "active",
  },
  {
    id: "col_02",
    name: "Everyday Kurtis",
    handle: "everyday-kurtis",
    productCount: 6,
    status: "active",
  },
  {
    id: "col_03",
    name: "Wedding Guest",
    handle: "wedding-guest",
    productCount: 4,
    status: "draft",
  },
];

function categorySlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const MOCK_ADMIN_CATEGORIES: AdminCategory[] = CATEGORIES.filter(
  (c) => c !== "All",
).map((name, index) => ({
  id: `cat_${index + 1}`,
  name,
  slug: categorySlug(name),
  productCount: MOCK_PRODUCTS.filter((p) => p.category === name).length,
}));

export const MOCK_OPTIONS: AdminOptionValue[] = [
  {
    id: "opt_size",
    label: "Size",
    type: "size",
    values: ["XS", "S", "M", "L", "XL", "XXL", "Free Size"],
  },
  {
    id: "opt_color",
    label: "Color",
    type: "color",
    values: [
      "Indigo",
      "Mustard",
      "Ivory",
      "Rose",
      "Wine",
      "Emerald",
      "Maroon",
      "Teal",
      "Plum",
      "Mint",
      "Navy",
      "Blush",
      "Berry",
      "Lavender",
      "Jamuni",
      "Gold",
      "Champagne",
    ],
  },
];

export function getInventoryRows(): InventoryRow[] {
  const rows: InventoryRow[] = [];
  for (const product of MOCK_PRODUCTS) {
    for (const variant of product.variants) {
      rows.push({
        productId: product.id,
        productName: product.name,
        sku: `${product.id}-${variant.id}`,
        variant: `${variant.color} / ${variant.size}`,
        stock: variant.stock,
        lowStockThreshold: 5,
      });
    }
  }
  return rows;
}

export function getAdminStats() {
  const inventory = getInventoryRows();
  const lowStock = inventory.filter((r) => r.stock > 0 && r.stock <= r.lowStockThreshold).length;
  const outOfStock = inventory.filter((r) => r.stock === 0).length;

  return {
    ordersOpen: MOCK_ORDERS.filter(
      (o) => o.status === "pending" || o.status === "confirmed",
    ).length,
    productsCount: MOCK_PRODUCTS.length,
    customersCount: MOCK_CUSTOMERS.length,
    lowStock,
    outOfStock,
  };
}