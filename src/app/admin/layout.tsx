import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { AdminContentShell } from "@/features/admin/components/admin-content-shell";
import { AdminMainScroll } from "@/features/admin/components/admin-main-scroll";
import { AdminPageFallback } from "@/features/admin/components/admin-page-fallback";
import { AdminSidebar } from "@/features/admin/components/admin-sidebar";
import { requireAdminUser } from "@/lib/auth/guards";
import { formatUserFullName, userInitials } from "@/lib/auth/user-display";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s · Admin",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  const admin = await requireAdminUser();

  return (
    <div className="flex h-dvh max-h-dvh w-full max-w-[100vw] flex-col overflow-hidden bg-background text-foreground md:flex-row">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to admin content
      </a>
      <AdminSidebar
        user={{
          name: formatUserFullName(admin),
          email: admin.email,
          initials: userInitials(admin),
        }}
      />
      <main
        id="admin-main"
        tabIndex={-1}
        className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-muted/20 outline-none md:border-l md:border-border"
      >
        <AdminMainScroll>
          <AdminContentShell>
            <Suspense fallback={<AdminPageFallback />}>{children}</Suspense>
          </AdminContentShell>
        </AdminMainScroll>
      </main>
    </div>
  );
}