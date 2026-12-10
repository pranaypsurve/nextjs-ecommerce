import { AdminProductModuleTabs } from "@/features/admin/components/admin-product-module-tabs";

export default function AdminProductModuleLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <AdminProductModuleTabs />
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}