import { connection } from "next/server";

import { Footer } from "@/components/layout/footer";
import { FooterGate } from "@/components/layout/footer-gate";
import { StoreHeader } from "@/components/layout/store-header";
import { listStoreCategories } from "@/features/products/repositories/products";
import { getCurrentUser } from "@/lib/auth/session";

export default async function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  const [user, categories] = await Promise.all([
    getCurrentUser(),
    listStoreCategories(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <StoreHeader
        user={user}
        categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
      />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <FooterGate>
        <Footer />
      </FooterGate>
    </div>
  );
}
