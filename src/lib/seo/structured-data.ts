import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo/site";
import type { Product } from "@/features/products/types";
import { STORE_CURRENCY } from "@/lib/money/constants";

export type Crumb = { name: string; href: string };

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    logo: absoluteUrl("/opengraph-image"),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/products?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.href),
    })),
  };
}

function minorToMajor(amountMinor: number): string {
  return (amountMinor / 100).toFixed(2);
}

/**
 * Product + Offer(s). No AggregateRating: we only emit data we actually have.
 */
export function productJsonLd(product: Product) {
  const currency = (product.storeCurrencyCode ?? STORE_CURRENCY).toUpperCase();
  const url = absoluteUrl(`/products/${product.slug}`);
  const prices = product.variants.map((v) => v.priceCents);
  const low = prices.length ? Math.min(...prices) : product.priceCents;
  const high = prices.length ? Math.max(...prices) : product.priceCents;
  const availability = product.inStock
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";

  const offers =
    low === high
      ? {
          "@type": "Offer",
          url,
          priceCurrency: currency,
          price: minorToMajor(low),
          availability,
          itemCondition: "https://schema.org/NewCondition",
        }
      : {
          "@type": "AggregateOffer",
          url,
          priceCurrency: currency,
          lowPrice: minorToMajor(low),
          highPrice: minorToMajor(high),
          offerCount: product.variants.length,
          availability,
        };

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((src) => absoluteUrl(src)),
    sku: product.variants[0]?.id,
    category: product.category,
    brand: { "@type": "Brand", name: SITE_NAME },
    url,
    offers,
  };
}

export function itemListJsonLd(
  name: string,
  products: Pick<Product, "slug" | "name">[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/products/${product.slug}`),
      name: product.name,
    })),
  };
}

export function faqJsonLd(items: readonly { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
