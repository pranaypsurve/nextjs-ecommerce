import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { StoreMain, storeBody } from "@/components/store/store-chrome";
import { POLICY_LINKS } from "@/features/account/content/legal-dummy";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Policies",
  description:
    "Read Prasiddhi Collections terms of use, privacy policy, return policy and grievance redressal process.",
  alternates: { canonical: "/policies" },
};

export default function PoliciesPage() {
  return (
    <StoreMain tight className="max-w-3xl">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Policies", href: "/policies" },
        ]}
      />
      <h1 className="mb-2 mt-6 font-display text-3xl tracking-tight sm:text-4xl">
        Policies
      </h1>
      <p className={cn(storeBody, "mb-8")}>
        Everything you need to know about shopping with us.
      </p>
      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {POLICY_LINKS.map((policy) => (
          <li key={policy.slug}>
            <Link
              href={`/policies/${policy.slug}`}
              className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-secondary/50"
            >
              <span>
                <span className="block font-medium">{policy.title}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {policy.description}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </StoreMain>
  );
}
