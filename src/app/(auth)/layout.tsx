import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Store } from "lucide-react";

import { storeBody, storeContainer } from "@/components/store/store-chrome";
import { redirectAuthenticatedFromGuestAuth } from "@/lib/auth/guards";
import { SITE_NAME } from "@/lib/seo/site";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  await redirectAuthenticatedFromGuestAuth();

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-secondary/30 to-background">
      <div
        className={`${storeContainer} flex flex-1 flex-col items-center justify-center py-12`}
      >
        <Link
          href="/"
          className="mb-8 flex items-center gap-2 font-display text-2xl tracking-tight text-foreground transition-opacity hover:opacity-80"
        >
          <Store className="size-5 text-accent" aria-hidden />
          {SITE_NAME}
        </Link>
        <div className="w-full max-w-md">{children}</div>
        <p className={`${storeBody} mt-8 text-center`}>
          <Link
            href="/products"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Continue shopping
          </Link>
        </p>
      </div>
    </div>
  );
}