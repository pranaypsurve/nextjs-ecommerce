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
    customerName: "Elena Marchand",
    email: "elena.m@example.com",
    totalCents: 41800,
    status: "paid",
    placedAt: "2026-03-28T14:22:00.000Z",
    itemCount: 2,
  },
  {
    id: "",
    orderNumber: "ORD-2026-D4E5F6",
    customerName: "James Okonkwo",
    email: "j.okonkwo@example.com",
    totalCents: 12900,
    status: "fulfilled",
    placedAt: "2026-03-27T09:10:00.000Z",
    itemCount: 1,
  },
  {
    id: "",
    orderNumber: "ORD-2026-G7H8J9",
    customerName: "Sofia Laurent",
    email: "sofia.l@example.com",
    totalCents: 89200,
    status: "pending",
    placedAt: "2026-03-26T18:45:00.000Z",
    itemCount: 3,
  },
  {
    id: "",
    orderNumber: "ORD-2026-K2L3M4",
    customerName: "Noah Patel",
    email: "noah.patel@example.com",
    totalCents: 3800,
    status: "cancelled",
    placedAt: "2026-03-25T11:02:00.000Z",
    itemCount: 1,
  },
];

export const MOCK_CUSTOMERS: AdminCustomer[] = [
  {
    id: "cus_001",
    name: "Elena Marchand",
    email: "elena.m@example.com",
    ordersCount: 4,
    totalSpentCents: 124500,
    joinedAt: "2025-08-12T00:00:00.000Z",
  },
  {
    id: "cus_002",
    name: "James Okonkwo",
    email: "j.okonkwo@example.com",
    ordersCount: 2,
    totalSpentCents: 31700,
    joinedAt: "2025-11-03T00:00:00.000Z",
  },
  {
    id: "cus_003",
    name: "Sofia Laurent",
    email: "sofia.l@example.com",
    ordersCount: 6,
    totalSpentCents: 210800,
    joinedAt: "2025-06-20T00:00:00.000Z",
  },
  {
    id: "cus_004",
    name: "Noah Patel",
    email: "noah.patel@example.com",
    ordersCount: 1,
    totalSpentCents: 3800,
    joinedAt: "2026-02-14T00:00:00.000Z",
  },
];

export const MOCK_COLLECTIONS: AdminCollection[] = [
  {
    id: "col_01",
    name: "Spring Atelier",
    handle: "spring-atelier",
    productCount: 12,
    status: "active",
  },
  {
    id: "col_02",
    name: "Essential Icons",
    handle: "essential-icons",
    productCount: 8,
    status: "active",
  },
  {
    id: "col_03",
    name: "Fine Jewelry Edit",
    handle: "fine-jewelry-edit",
    productCount: 5,
    status: "draft",
  },
];

export const MOCK_ADMIN_CATEGORIES: AdminCategory[] = CATEGORIES.filter(
  (c) => c !== "All",
).map((name, index) => ({
  id: `cat_${index + 1}`,
  name,
  slug: name.toLowerCase().replace(/\s+/g, "-"),
  productCount: MOCK_PRODUCTS.filter((p) => p.category === name).length,
}));

export const MOCK_OPTIONS: AdminOptionValue[] = [
  {
    id: "opt_size",
    label: "Size",
    type: "size",
    values: ["XS", "S", "M", "L", "XL", "8", "9", "10", "40mm", "42mm", "One Size"],
  },
  {
    id: "opt_color",
    label: "Color",
    type: "color",
    values: [
      "Black",
      "White",
      "Charcoal",
      "Camel",
      "Ivory",
      "Ocean",
      "Brown",
      "Silver",
      "Graphite",
      "Forest",
      "Rust",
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
    ordersOpen: MOCK_ORDERS.filter((o) => o.status === "pending" || o.status === "paid").length,
    productsCount: MOCK_PRODUCTS.length,
    customersCount: MOCK_CUSTOMERS.length,
    lowStock,
    outOfStock,
  };
}