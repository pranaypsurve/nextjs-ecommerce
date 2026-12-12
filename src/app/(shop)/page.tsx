import type { Metadata } from "next";
import { Suspense } from "react";

import { HomeDynamicSections } from "@/features/products/components/home-dynamic-sections";
import { HomeDynamicSectionsFallback } from "@/features/products/components/home-dynamic-sections-fallback";
import { HomeHero } from "@/features/products/components/home-hero";
import { HomeTrustStrip } from "@/features/products/components/home-trust-strip";
import { storePageMetadata } from "@/lib/seo/default-metadata";
import { JsonLd } from "@/lib/seo/json-ld";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/seo/site";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = {
  ...storePageMetadata({
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    path: "/",
  }),
  title: { absolute: `${SITE_NAME} — ${SITE_TAGLINE}` },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <HomeHero />
      <HomeTrustStrip />
      <Suspense fallback={<HomeDynamicSectionsFallback />}>
        <HomeDynamicSections />
      </Suspense>
    </>
  );
}
