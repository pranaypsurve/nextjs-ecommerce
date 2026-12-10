import { AdminSettingsTabs } from "@/features/admin/components/admin-settings-tabs";

export default function AdminSettingsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <AdminSettingsTabs />
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}