import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { AccountPageHeader } from "@/features/account/components/account-page-header";
import { POLICY_LINKS } from "@/features/account/content/legal-dummy";

export default function AccountPoliciesPage() {
  return (
    <div className="space-y-8">
      <AccountPageHeader
        title="Terms, Policies & Licences"
        description="Legal information for using Prasiddhi Collections. Placeholder text only."
      />
      <ul className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70 bg-card">
        {POLICY_LINKS.map((policy) => (
          <li key={policy.slug}>
            <Link
              href={`/account/policies/${policy.slug}`}
              className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-secondary/40 sm:px-6"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{policy.title}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {policy.description}
                </span>
              </span>
              <ChevronRight
                className="size-5 shrink-0 text-muted-foreground"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}