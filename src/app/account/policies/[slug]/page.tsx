import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LegalDocumentPage } from "@/features/account/components/legal-document-page";
import {
  POLICY_BODY,
  POLICY_LINKS,
  type PolicySlug,
} from "@/features/account/content/legal-dummy";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return POLICY_LINKS.map((p) => ({ slug: p.slug }));
}

export default function AccountPolicyDocumentPage({ params }: PageProps) {
  return (
    <Suspense fallback={null}>
      <PolicyDocument params={params} />
    </Suspense>
  );
}

async function PolicyDocument({ params }: PageProps) {
  const { slug } = await params;
  const doc = POLICY_BODY[slug as PolicySlug];
  if (!doc) {
    notFound();
  }
  return <LegalDocumentPage title={doc.title} sections={doc.sections} />;
}
