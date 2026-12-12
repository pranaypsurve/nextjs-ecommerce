import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { StoreMain } from "@/components/store/store-chrome";
import { ProductDetailClient } from "@/features/products/components/product-detail-client";
import { ProductDetailSkeleton } from "@/features/products/components/product-detail-skeleton";
import { ProductGrid } from "@/features/products/components/product-grid";
import {
  getProductBySlug,
  listProductSlugs,
  listRelatedProducts,
} from "@/features/products/repositories/products";
import { JsonLd } from "@/lib/seo/json-ld";
import { absoluteUrl, metaDescription, SITE_NAME } from "@/lib/seo/site";
import { productJsonLd } from "@/lib/seo/structured-data";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await listProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: ProductPageProps,
): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product not found", robots: { index: false, follow: false } };
  }

  const description = metaDescription(product.description);
  const path = `/products/${product.slug}`;
  const images = product.images.map((src) => ({
    url: absoluteUrl(src),
    alt: product.name,
  }));

  return {
    title: product.name,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      title: product.name,
      description,
      url: absoluteUrl(path),
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: images.map((i) => i.url),
    },
  };
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

async function ProductDetail({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const related = await listRelatedProducts(product, 4);

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Products", href: "/products" },
    ...(product.categorySlug
      ? [{ name: product.category, href: `/category/${product.categorySlug}` }]
      : []),
    { name: product.name, href: `/products/${product.slug}` },
  ];

  return (
    <StoreMain tight className="pb-28 lg:pb-12">
      <JsonLd data={productJsonLd(product)} />
      <Breadcrumbs items={crumbs} className="mb-6" />
      <ProductDetailClient product={product} />

      {related.length > 0 ? (
        <section className="mt-16 border-t border-border pt-12 sm:mt-20" aria-labelledby="related-heading">
          <h2
            id="related-heading"
            className="mb-8 font-display text-2xl tracking-tight sm:text-3xl"
          >
            You may also like
          </h2>
          <ProductGrid products={related} />
        </section>
      ) : null}
    </StoreMain>
  );
}