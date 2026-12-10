"use client";

import { AdminModuleTabBar } from "@/features/admin/components/admin-module-tab-bar";

const tabs = [
  { href: "/admin/settings/users", label: "Users" },
  { href: "/admin/settings/return-reasons", label: "Return reasons" },
  { href: "/admin/settings/refund-reasons", label: "Refund reasons" },
] as const;

export function AdminSettingsTabs() {
  return <AdminModuleTabBar tabs={tabs} ariaLabel="Settings" />;
}