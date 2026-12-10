"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  HelpCircle,
  Package,
  Scale,
  UserRound,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { POLICY_LINKS } from "@/features/account/content/legal-dummy";

const mainLinks = [
  { href: "/account/profile", label: "Profile & security", icon: UserRound },
  { href: "/account/orders", label: "Orders", icon: Package },
] as const;

export function AccountNav() {
  const pathname = usePathname();
  const policiesActive = pathname.startsWith("/account/policies");
  const faqsActive = pathname === "/account/faqs";

  return (
    <nav
      aria-label="Account"
      className="space-y-6 rounded-xl border border-border/70 bg-card p-2 shadow-sm lg:sticky lg:top-24"
    >
      <div>
        <p className="px-3 pb-2 pt-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Account
        </p>
        {mainLinks.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href ||
            (href !== "/account/profile" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-secondary text-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {label}
            </Link>
          );
        })}
      </div>

      <div>
        <p className="px-3 pb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          FAQ &amp; Terms
        </p>
        <Link
          href="/account/faqs"
          aria-current={faqsActive ? "page" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
            faqsActive
              ? "bg-secondary text-foreground shadow-sm"
              : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
          )}
        >
          <HelpCircle className="size-4 shrink-0" aria-hidden />
          FAQs
        </Link>
        <Link
          href="/account/policies"
          aria-current={
            policiesActive && pathname === "/account/policies" ? "page" : undefined
          }
          className={cn(
            "mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
            policiesActive
              ? "bg-secondary/80 text-foreground"
              : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
          )}
        >
          <Scale className="size-4 shrink-0" aria-hidden />
          <span className="min-w-0 leading-snug">
            Terms, Policies &amp; Licences
          </span>
        </Link>
        {policiesActive ? (
          <ul className="ml-2 mt-1 space-y-0.5 border-l border-border/60 pl-2">
            {POLICY_LINKS.map((policy) => {
              const href = `/account/policies/${policy.slug}`;
              const active = pathname === href;
              return (
                <li key={policy.slug}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-colors",
                      active
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
                    )}
                  >
                    <FileText className="size-3.5 shrink-0" aria-hidden />
                    {policy.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </nav>
  );
}