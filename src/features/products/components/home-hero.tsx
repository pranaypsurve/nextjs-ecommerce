import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Check } from "lucide-react";

import { storeContainer } from "@/components/store/store-chrome";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  optimizedImageUrl,
  primaryProductImage,
} from "@/features/products/lib/product-image";
import { getHomeData } from "@/features/products/lib/home-data";
import { FREE_SHIPPING_THRESHOLD_MINOR } from "@/lib/commerce/shipping";
import { SITE_NAME } from "@/lib/seo/site";
import { cn, formatCurrency } from "@/lib/utils";

async function HeroBannerImage() {
  const { products, sareeHighlight } = await getHomeData();
  const lead =
    products.find((p) => p.category === "Sarees") ?? products[0];
  if (!lead) {
    return null;
  }

  const src = optimizedImageUrl(primaryProductImage(lead.images), "hero");

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-muted sm:aspect-[3/4] lg:aspect-[4/5]">
      <Image
        src={src}
        alt={lead.name}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 45vw"
        className="object-cover"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
      />
      {sareeHighlight ? (
        <div className="absolute bottom-4 left-4 right-4 rounded-lg bg-background/90 p-3 text-sm backdrop-blur sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-xs">
          <p className="font-medium">{sareeHighlight.name}</p>
          <p className="text-muted-foreground">
            {sareeHighlight.productCount} styles · from curated weaves
          </p>
          <Link
            href={`/category/${sareeHighlight.slug}`}
            className="mt-1 inline-flex items-center gap-1 font-medium text-accent underline-offset-4 hover:underline"
          >
            Shop sarees
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function HeroBannerFallback() {
  return <Skeleton className="aspect-[4/5] w-full rounded-2xl sm:aspect-[3/4] lg:aspect-[4/5]" />;
}

export function HomeHero() {
  return (
    <section className="border-b border-border/60 bg-gradient-to-b from-secondary/50 to-background">
      <div
        className={cn(
          storeContainer,
          "grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-2 lg:gap-12 lg:py-16",
        )}
      >
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            {SITE_NAME}
          </p>
          <h1 className="mt-3 font-display text-4xl leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.25rem]">
            Sarees & kurta sets for every celebration
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0">
            Handloom-inspired weaves, Banarasi silks and ready-to-wear sets — styled
            like India&apos;s favourite ethnic brands, built for your new label.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Button asChild size="lg" className="h-11 px-7 text-base">
              <Link href="/category/sarees">
                Shop sarees
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-11 px-7 text-base">
              <Link href="/category/kurti-sets">Kurti sets</Link>
            </Button>
          </div>
          <ul className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground lg:justify-start">
            <li className="flex items-center gap-1.5">
              <Check className="size-4 text-success" aria-hidden />
              Up to 70% off select styles
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="size-4 text-success" aria-hidden />
              Free delivery over {formatCurrency(FREE_SHIPPING_THRESHOLD_MINOR)}
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="size-4 text-success" aria-hidden />
              Easy returns
            </li>
          </ul>
        </div>

        <div className="order-1 lg:order-2">
          <Suspense fallback={<HeroBannerFallback />}>
            <HeroBannerImage />
          </Suspense>
        </div>
      </div>
    </section>
  );
}