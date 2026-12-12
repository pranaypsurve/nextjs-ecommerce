import type { Metadata } from "next";
import type { ReactNode } from "react";
import { connection } from "next/server";

import { Footer } from "@/components/layout/footer";
import { StoreHeader } from "@/components/layout/store-header";
import { AccountShell } from "@/features/account/components/account-shell";
import { listStoreCategories } from "@/features/products/repositories/products";
import { requireAuthenticatedUser } from "@/lib/auth/guards";
import { SITE_NAME } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: { default: "My account", template: `%s · My account · ${SITE_NAME}` },
  robots: { index: false, follow: false },
};

export default async function AccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const [user, categories] = await Promise.all([
    requireAuthenticatedUser(),
    listStoreCategories(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader
        user={user}
        categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
      />
      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:py-12"
      >
        <AccountShell>{children}</AccountShell>
      </main>
      <Footer />
    </div>
  );
}
