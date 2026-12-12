import type { Metadata } from "next";
import Link from "next/link";
import { Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import { storeBody, storeContainer } from "@/components/store/store-chrome";
import { SITE_NAME } from "@/lib/seo/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

const suggestions = [
  { href: "/products", label: "Shop all products" },
  { href: "/products?sort=newest", label: "New arrivals" },
  { href: "/faq", label: "Help & FAQs" },
] as const;

/** Self-contained (no session/DB) so 404s stay static and fast. */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-secondary/40 to-background">
      <div className={cn(storeContainer, "flex flex-1 flex-col items-center justify-center py-16 text-center")}>
        <Link href="/" className="mb-10 flex items-center gap-2 font-display text-2xl">
          <Store className="size-5 text-accent" aria-hidden />
          {SITE_NAME}
        </Link>
        <p className="text-sm font-medium tracking-widest text-accent">404</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">
          We can&apos;t find that page
        </h1>
        <p className={cn(storeBody, "mt-4 max-w-md text-base")}>
          The link may be broken or the product may no longer be available.
          Here are some good places to continue.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/">Back to home</Link>
          </Button>
          {suggestions.map((s) => (
            <Button key={s.href} asChild size="lg" variant="outline">
              <Link href={s.href}>{s.label}</Link>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
