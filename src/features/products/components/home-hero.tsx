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
import { cn, formatCurrency } from "@/lib/utils";

const collageFrame = "relative overflow-hidden rounded-2xl bg-muted";

async function HeroCollage() {
  const { products } = await getHomeData();
  const pics = products
    .slice(0, 3)
    .map((p, i) => ({
      src: optimizedImageUrl(
        primaryProductImage(p.images),
        i === 0 ? "hero" : "card",
      ),
      alt: p.name,
      priority: i === 0,
    }));

  if (pics.length === 0) {
    return <HeroCollageFallback />;
  }

  return (
    <div className="grid aspect-[5/4] grid-cols-2 grid-rows-2 gap-3 sm:gap-4 lg:aspect-[4/4.2]">
      <div className={cn(collageFrame, "row-span-2")}>
        <Image
          src={pics[0]!.src}
          alt={pics[0]!.alt}
          fill
          priority={pics[0]!.priority}
          sizes="(max-width: 1024px) 50vw, 28vw"
          className="object-cover"
        />
      </div>
      {pics.slice(1, 3).map((pic) => (
        <div key={pic.src} className={collageFrame}>
          <Image
            src={pic.src}
            alt={pic.alt}
            fill
            loading="lazy"
            sizes="(max-width: 1024px) 50vw, 20vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}

function HeroCollageFallback() {
  return (
    <div className="grid aspect-[5/4] grid-cols-2 grid-rows-2 gap-3 sm:gap-4 lg:aspect-[4/4.2]">
      <Skeleton className="row-span-2 rounded-2xl" />
      <Skeleton className="rounded-2xl" />
      <Skeleton className="rounded-2xl" />
    </div>
  );
}

export function HomeHero() {
  return (
    <section className="border-b border-border/60 bg-gradient-to-br from-secondary/60 via-background to-background">
      <div
        className={cn(
          storeContainer,
          "grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20",
        )}
      >
        <div className="text-center lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
            New season · Just landed
          </p>
          <h1 className="mt-4 font-display text-4xl leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Everyday essentials, beautifully considered.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0">
            Apparel, footwear, accessories and home pieces — chosen for
            quality, comfort and lasting style, from browse to doorstep.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Button asChild size="lg" className="h-11 px-7 text-base">
              <Link href="/products?sort=newest">
                Shop new arrivals
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-11 px-7 text-base">
              <Link href="#categories">Browse categories</Link>
            </Button>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground lg:justify-start">
            <li className="flex items-center gap-1.5">
              <Check className="size-4 text-success" aria-hidden />
              Free delivery over {formatCurrency(FREE_SHIPPING_THRESHOLD_MINOR)}
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="size-4 text-success" aria-hidden />
              Easy returns
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="size-4 text-success" aria-hidden />
              Secure checkout
            </li>
          </ul>
        </div>

        <Suspense fallback={<HeroCollageFallback />}>
          <HeroCollage />
        </Suspense>
      </div>
    </section>
  );
}
