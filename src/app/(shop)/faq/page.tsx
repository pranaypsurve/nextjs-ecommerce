import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";

import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { StoreMain } from "@/components/store/store-chrome";
import { FAQ_ITEMS } from "@/features/account/content/legal-dummy";
import { JsonLd } from "@/lib/seo/json-ld";
import { faqJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = {
  title: "FAQs",
  description:
    "Answers about delivery times, cancellations, payments and tracking your Prasiddhi Collections order.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <StoreMain tight className="max-w-3xl">
      <JsonLd data={faqJsonLd(FAQ_ITEMS)} />
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "FAQs", href: "/faq" },
        ]}
      />
      <h1 className="mb-2 mt-6 font-display text-3xl tracking-tight sm:text-4xl">
        Frequently asked questions
      </h1>
      <p className="mb-8 text-muted-foreground">
        Quick answers about orders, delivery and payments.
      </p>
      <div className="divide-y divide-border rounded-xl border border-border bg-card">
        {FAQ_ITEMS.map((item, index) => (
          <details key={item.question} open={index === 0} className="group px-5 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
              <h2 className="text-base font-medium">{item.question}</h2>
              <ChevronDown
                className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </StoreMain>
  );
}
