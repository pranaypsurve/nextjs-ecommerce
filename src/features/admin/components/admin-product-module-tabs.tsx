"use client";

import { AdminModuleTabBar } from "@/features/admin/components/admin-module-tab-bar";

const tabs = [
  { href: "/admin/products", label: "Products" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/product-options", label: "Product options" },
] as const;

export function AdminProductModuleTabs() {
  return <AdminModuleTabBar tabs={tabs} ariaLabel="Product module" />;
}