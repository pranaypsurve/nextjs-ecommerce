import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gem, ShieldCheck, Truck } from "lucide-react";

import {
  storeBody,
  storeContainer,
  storeSectionY,
} from "@/components/store/store-chrome";
import { Button } from "@/components/ui/button";
import { ProductGrid } from "@/features/products/components/product-grid";
import { getHomeData } from "@/features/products/lib/home-data";
import {
  optimizedImageUrl,
  PRODUCT_IMAGE_PLACEHOLDER,
} from "@/features/products/lib/product-image";
import { cn } from "@/lib/utils";

function SectionHeader({
  title,
  description,
  href,
  hrefLabel = "View all",
}: {
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <header className="mb-8 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl tracking-tight sm:text-3xl">{title}</h2>
        {description ? <p className={cn(storeBody, "mt-1.5")}>{description}</p> : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          {hrefLabel}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </header>
  );
}

const PROMISES = [
  {
    icon: Gem,
    title: "Curated, not crowded",
    text: "A focused edit of pieces selected for materials, fit and longevity.",
  },
  {
    icon: Truck,
    title: "Delivered with care",
    text: "Tracked shipping across India with careful, protective packaging.",
  },
  {
    icon: ShieldCheck,
    title: "Shop with confidence",
    text: "Secure checkout and a straightforward returns process if it isn't right.",
  },
] as const;

export async function HomeDynamicSections() {
  const { categories, newArrivals, onSale } = await getHomeData();

  return (
    <>
      {categories.length > 0 ? (
        <section id="categories" className={cn(storeContainer, storeSectionY)}>
          <SectionHeader
            title="Shop by category"
            description="Find your way around the collection."
            href="/products"
            hrefLabel="All products"
          />
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
            {categories.slice(0, 6).map((category, index) => (
              <li key={category.id}>
                <Link
                  href={`/category/${category.slug}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-muted"
                >
                  <Image
                    src={optimizedImageUrl(
                      category.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER,
                      "category",
                    )}
                    alt=""
                    fill
                    priority={index < 2}
                    sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 16vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"
                  />
                  <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <span className="block font-display text-lg leading-tight">
                      {category.name}
                    </span>
                    <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-white/85">
                      {category.productCount}{" "}
                      {category.productCount === 1 ? "item" : "items"}
                      <ArrowRight
                        className="size-3 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {newArrivals.length > 0 ? (
        <section className={cn(storeContainer, "pb-12 sm:pb-16 lg:pb-20")}>
          <SectionHeader
            title="New arrivals"
            description="Fresh in this week."
            href="/products?sort=newest"
          />
          <ProductGrid products={newArrivals} priorityCount={4} />
        </section>
      ) : null}

      {onSale.length > 0 ? (
        <section className="border-y border-border/60 bg-secondary/40">
          <div className={cn(storeContainer, storeSectionY)}>
            <SectionHeader
              title="Offers worth a look"
              description="Limited-time price drops on customer favourites."
              href="/products?sale=1"
              hrefLabel="Shop sale"
            />
            <ProductGrid products={onSale} />
          </div>
        </section>
      ) : null}

      <section className={cn(storeContainer, storeSectionY)} aria-label="Why Meridian">
        <ul className="grid gap-8 sm:grid-cols-3">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="text-center sm:text-left">
              <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-secondary text-accent sm:mx-0">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-xl">{title}</h3>
              <p className={cn(storeBody, "mt-2")}>{text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex justify-center">
          <Button asChild size="lg" variant="outline">
            <Link href="/products">Explore the full collection</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
