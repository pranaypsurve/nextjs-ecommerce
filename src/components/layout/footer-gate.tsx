"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import { CopyrightYear } from "@/components/layout/copyright-year";
import { storeBody, storeContainer } from "@/components/store/store-chrome";
import { SITE_NAME } from "@/lib/seo/site";
import { cn } from "@/lib/utils";

/** Checkout gets a minimal footer; everywhere else the full footer renders. */
export function FooterGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname.startsWith("/checkout")) {
    return (
      <footer className="mt-auto border-t border-border/70">
        <div className={cn(storeContainer, "py-6")}>
          <p className={cn(storeBody, "text-center")}>
            © <CopyrightYear /> {SITE_NAME} · Secure, encrypted checkout
          </p>
        </div>
      </footer>
    );
  }

  return <>{children}</>;
}
