import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { StoreMain } from "@/components/store/store-chrome";
import {
  POLICY_BODY,
  POLICY_LINKS,
  type PolicySlug,
} from "@/features/account/content/legal-dummy";

type PolicyPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return POLICY_LINKS.map((policy) => ({ slug: policy.slug }));
}

export async function generateMetadata({ params }: PolicyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const meta = POLICY_LINKS.find((p) => p.slug === slug);
  if (!meta) {
    return { title: "Policy not found", robots: { index: false } };
  }
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/policies/${meta.slug}` },
  };
}

export default function PolicyPage({ params }: PolicyPageProps) {
  return (
    <Suspense
      fallback={
        <StoreMain tight className="max-w-3xl">
          <div className="h-96" aria-hidden />
        </StoreMain>
      }
    >
      <PolicyContent params={params} />
    </Suspense>
  );
}

async function PolicyContent({ params }: PolicyPageProps) {
  const { slug } = await params;
  const doc = POLICY_BODY[slug as PolicySlug];
  if (!doc) {
    notFound();
  }

  return (
    <StoreMain tight className="max-w-3xl">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Policies", href: "/policies" },
          { name: doc.title, href: `/policies/${slug}` },
        ]}
      />
      <h1 className="mb-8 mt-6 font-display text-3xl tracking-tight sm:text-4xl">
        {doc.title}
      </h1>
      {process.env.NODE_ENV !== "production" ? (
        <p className="mb-6 rounded-lg border border-dashed border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Placeholder policy copy for development — replace before go-live.
        </p>
      ) : null}
      <div className="space-y-8">
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-lg font-semibold tracking-tight">{section.heading}</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">{section.body}</p>
          </section>
        ))}
      </div>
    </StoreMain>
  );
}
