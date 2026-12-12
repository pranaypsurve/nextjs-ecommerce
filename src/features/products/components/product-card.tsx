import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { QuickAddButton } from "@/features/products/components/quick-add-button";
import { discountPercent } from "@/features/products/lib/catalog-query";
import {
  optimizedImageUrl,
  PRODUCT_IMAGE_PLACEHOLDER,
  primaryProductImage,
} from "@/features/products/lib/product-image";
import type { Product } from "@/features/products/types";
import { cn, formatCurrency } from "@/lib/utils";

type ProductCardProps = {
  product: Product;
  className?: string;
  /** Mark as LCP candidate (first row of a listing). */
  priority?: boolean;
};

export function ProductCard({ product, className, priority }: ProductCardProps) {
  const image = optimizedImageUrl(primaryProductImage(product.images), "card");
  const hoverRaw =
    product.images[1] && product.images[1] !== PRODUCT_IMAGE_PLACEHOLDER
      ? product.images[1]
      : null;
  const hoverImage = hoverRaw ? optimizedImageUrl(hoverRaw, "card") : null;

  const discount = discountPercent(product);
  const soldOut = !product.inStock;
  const isNew = product.badge === "New";

  const swatches = Array.from(
    new Map(
      product.variants
        .filter((v) => v.color && v.color !== "Default")
        .map((v) => [v.color, v.colorHex]),
    ).entries(),
  );

  const quickAddVariant =
    product.variants.length === 1 && product.variants[0]!.stock > 0
      ? product.variants[0]!
      : null;

  const href = `/products/${product.slug}`;

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
        <Link
          href={href}
          aria-label={product.name}
          className="absolute inset-0 z-10"
        />
        <Image
          src={image}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={cn(
            "object-cover transition duration-500",
            hoverImage ? "group-hover:opacity-0" : "group-hover:scale-[1.03]",
            soldOut && "opacity-70",
          )}
        />
        {hoverImage ? (
          <Image
            src={hoverImage}
            alt=""
            fill
            loading="lazy"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="hidden object-cover transition duration-500 lg:block lg:opacity-0 lg:group-hover:opacity-100"
          />
        ) : null}

        <div className="pointer-events-none absolute left-2.5 top-2.5 z-20 flex flex-col items-start gap-1.5">
          {soldOut ? (
            <Badge variant="secondary" className="bg-background/95 text-foreground">
              Sold out
            </Badge>
          ) : discount ? (
            <Badge variant="sale">-{discount}%</Badge>
          ) : isNew ? (
            <Badge className="bg-background/95 text-foreground ring-1 ring-border">
              New
            </Badge>
          ) : null}
        </div>

        {quickAddVariant ? (
          <QuickAddButton
            productId={product.id}
            slug={product.slug}
            name={product.name}
            image={image}
            variant={quickAddVariant}
            className="absolute bottom-2.5 right-2.5 z-20 md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
          />
        ) : null}
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {product.category}
        </p>
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
          <Link href={href} className="hover:text-accent">
            {product.name}
          </Link>
        </h3>
        <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {product.variants.length > 1 ? "From " : ""}
            {formatCurrency(product.priceCents)}
          </span>
          {discount && product.compareAtCents ? (
            <span className="text-xs tabular-nums text-muted-foreground line-through">
              {formatCurrency(product.compareAtCents)}
            </span>
          ) : null}
        </p>
        {swatches.length > 0 ? (
          <ul className="mt-1 flex items-center gap-1.5" aria-label="Available colors">
            {swatches.slice(0, 4).map(([color, hex]) => (
              <li
                key={color}
                title={color}
                className="size-3.5 rounded-full border border-border"
                style={{ backgroundColor: hex }}
              />
            ))}
            {swatches.length > 4 ? (
              <li className="text-xs text-muted-foreground">
                +{swatches.length - 4}
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
