import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gem, ShieldCheck, Truck } from "lucide-react";

import {
  storeBody,
  storeContainer,
  storeSectionY,
} from "@/components/store/store-chrome";
import { Button } from "@/components/ui/button";
import {
  HOME_OCCASION_TILES,
  HOME_WEAVE_TILES,
} from "@/features/products/data/home-collections";
import { HomeCollectionTiles } from "@/features/products/components/home-collection-tiles";
import { ProductCarousel } from "@/features/products/components/product-carousel";
import { ProductGrid } from "@/features/products/components/product-grid";
import { getHomeData } from "@/features/products/lib/home-data";
import {
  optimizedImageUrl,
  PRODUCT_IMAGE_PLACEHOLDER,
} from "@/features/products/lib/product-image";
import { SITE_NAME } from "@/lib/seo/site";
import { cn } from "@/lib/utils";

function SectionHeader({
  eyebrow,
  title,
  description,
  href,
  hrefLabel = "View all",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <header className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
      <div>
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            {eyebrow}
          </p>
        ) : null}
        <h2
          className={cn(
            "font-display text-2xl tracking-tight sm:text-3xl",
            eyebrow && "mt-2",
          )}
        >
          {title}
        </h2>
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
    title: "Curated sarees & sets",
    text: "Every piece chosen for weave, drape and value — like leading ethnic brands, sized for a growing label.",
  },
  {
    icon: Truck,
    title: "Shipped across India",
    text: "Tracked delivery with protective packing for silks and embroideries.",
  },
  {
    icon: ShieldCheck,
    title: "Shop with confidence",
    text: "Secure checkout and easy returns if the fit or shade is not right.",
  },
] as const;

export async function HomeDynamicSections() {
  const { categories, trending, newLaunched, onSale, sareeHighlight } = await getHomeData();

  return (
    <>
      <HomeCollectionTiles title="Shop by weave" tiles={HOME_WEAVE_TILES} variant="weave" />

      {categories.length > 0 ? (
        <section id="categories" className={cn(storeContainer, storeSectionY)}>
          <SectionHeader
            eyebrow="Top categories"
            title="Sarees, sets & more"
            description="Every saree, one place — start where you love to shop."
            href="/products"
            hrefLabel="All products"
          />
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {categories.slice(0, 4).map((category, index) => (
              <li key={category.id} className={index === 0 ? "col-span-2 row-span-2" : ""}>
                <Link
                  href={`/category/${category.slug}`}
                  className={cn(
                    "group relative block overflow-hidden rounded-xl bg-muted",
                    index === 0 ? "aspect-[4/5] lg:aspect-auto lg:min-h-[420px]" : "aspect-[4/5]",
                  )}
                >
                  <Image
                    src={optimizedImageUrl(
                      category.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER,
                      "category",
                    )}
                    alt=""
                    fill
                    priority={index === 0}
                    sizes={
                      index === 0
                        ? "(max-width: 1024px) 100vw, 40vw"
                        : "(max-width: 640px) 50vw, 20vw"
                    }
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
                  />
                  <span className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                    <span className="block font-display text-xl leading-tight sm:text-2xl">
                      {category.name}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs text-white/85">
                      {category.productCount}{" "}
                      {category.productCount === 1 ? "style" : "styles"}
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

      {trending.length > 0 ? (
        <section className="border-y border-border/60 bg-secondary/30">
          <div className={cn(storeContainer, storeSectionY)}>
            <SectionHeader
              eyebrow="Trending now"
              title="Bestselling offers"
              description="Deep discounts on woven silks — same look as top Indian fashion sites."
              href="/products?sale=1"
              hrefLabel="All offers"
            />
            <ProductCarousel products={trending} priorityCount={3} />
          </div>
        </section>
      ) : null}

      <HomeCollectionTiles
        title="Celebrate in colour"
        tiles={HOME_OCCASION_TILES}
        variant="occasion"
      />

      {newLaunched.length > 0 ? (
        <section className={cn(storeContainer, "pb-12 sm:pb-16 lg:pb-20")}>
          <SectionHeader
            eyebrow="New launched"
            title="Fresh drops"
            description="Just added kurta sets, sarees and kurtis."
            href="/products?sort=newest"
          />
          <ProductCarousel products={newLaunched} />
        </section>
      ) : null}

      {sareeHighlight ? (
        <section className="bg-primary text-primary-foreground">
          <div
            className={cn(
              storeContainer,
              "flex flex-col items-center justify-between gap-6 py-12 sm:flex-row sm:py-14",
            )}
          >
            <div className="text-center sm:max-w-lg sm:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-primary-foreground/70">
                The saree store
              </p>
              <h2 className="mt-2 font-display text-3xl tracking-tight sm:text-4xl">
                {sareeHighlight.productCount}+ sarees to love
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
                Banarasi, Kanjivaram, Patola and organza — handpicked for{" "}
                {SITE_NAME}.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="h-11 shrink-0 bg-primary-foreground text-primary hover:bg-primary-foreground/90"
            >
              <Link href={`/category/${sareeHighlight.slug}`}>
                Shop sarees
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </section>
      ) : null}

      {onSale.length > 0 ? (
        <section className={cn(storeContainer, storeSectionY)}>
          <SectionHeader
            eyebrow="Exclusive offers"
            title="Best of the sale"
            href="/products?sale=1"
            hrefLabel="Shop sale"
          />
          <ProductGrid products={onSale.slice(0, 4)} priorityCount={4} />
        </section>
      ) : null}

      <section className={cn(storeContainer, storeSectionY)} aria-label={`Why ${SITE_NAME}`}>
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