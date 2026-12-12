export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "return_requested"
  | "refunded"
  | "cancelled";

export type AdminOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  totalCents: number;
  status: OrderStatus;
  placedAt: string;
  itemCount: number;
};

export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  ordersCount: number;
  totalSpentCents: number;
  joinedAt: string;
};

export type AdminCollection = {
  id: string;
  name: string;
  handle: string;
  productCount: number;
  status: "active" | "draft";
};

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  productCount: number;
};

export type AdminOptionValue = {
  id: string;
  label: string;
  type: "size" | "color";
  values: string[];
};

export type InventoryRow = {
  productId: string;
  productName: string;
  sku: string;
  variant: string;
  stock: number;
  lowStockThreshold: number;
};