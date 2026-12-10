"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AddToCartButton } from "@/features/cart/components/add-to-cart-button";
import { useCart } from "@/features/cart/components/cart-provider";
import { OptionVariantSelector } from "@/features/products/components/option-variant-selector";
import { ProductGallery } from "@/features/products/components/product-gallery";
import { discountPercent } from "@/features/products/lib/catalog-query";
import {
  primaryProductImage,
  productImageUrls,
} from "@/features/products/lib/product-image";
import { resolveStorefrontOptionGroups } from "@/features/products/lib/variant-option-availability";
import type { Product } from "@/features/products/types";
import { FREE_SHIPPING_THRESHOLD_MINOR } from "@/lib/commerce/shipping";
import { cn, formatCurrency } from "@/lib/utils";

type ProductDetailClientProps = {
  product: Product;
};

const LOW_STOCK_NOTICE = 5;

function Disclosure({
  title,
  defaultOpen,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={defaultOpen} className="group border-b border-border py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </details>
  );
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const images = useMemo(() => productImageUrls(product.images), [product.images]);

  const defaultVariant = useMemo(
    () => product.variants.find((v) => v.stock > 0) ?? product.variants[0],
    [product.variants],
  );
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    defaultVariant?.id ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  const storefrontOptionGroups = useMemo(
    () => resolveStorefrontOptionGroups(product.optionGroups, product.variants),
    [product.optionGroups, product.variants],
  );
  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId);
  const variantResolved = Boolean(selectedVariantId && selectedVariant);
  const inStock = Boolean(selectedVariant && selectedVariant.stock > 0);
  const canAddToCart = variantResolved && inStock;
  const showVariants = storefrontOptionGroups.length > 0;

  const displayPriceCents = selectedVariant?.priceCents ?? product.priceCents;
  const displayCompareAt = selectedVariant?.compareAtCents ?? product.compareAtCents;
  const discount = discountPercent({
    priceCents: displayPriceCents,
    compareAtCents: displayCompareAt,
  });
  const savingsCents =
    displayCompareAt && displayCompareAt > displayPriceCents
      ? displayCompareAt - displayPriceCents
      : 0;

  const maxQty = selectedVariant ? Math.max(1, selectedVariant.stock) : 1;
  const stockLeft = selectedVariant?.stock ?? 0;
  const lowStock = inStock && stockLeft <= LOW_STOCK_NOTICE;

  // Sticky mobile bar appears once the main CTA scrolls out of view.
  const ctaRef = useRef<HTMLDivElement>(null);
  const [ctaVisible, setCtaVisible] = useState(true);
  useEffect(() => {
    const node = ctaRef.current;
    if (!node) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setCtaVisible(entry?.isIntersecting ?? true),
      { threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function handleAddToCart() {
    if (!selectedVariant || !variantResolved || !inStock) {
      toast.error("Select an available in-stock option");
      return;
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: primaryProductImage(images),
      priceCents: selectedVariant.priceCents,
      quantity,
      variantId: selectedVariant.id,
      size: selectedVariant.size,
      color: selectedVariant.color,
    });
  }

  const showFromPrice =
    showVariants &&
    product.variants.length > 1 &&
    new Set(product.variants.map((v) => v.priceCents)).size > 1;

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <ProductGallery images={images} name={product.name} />

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            {product.categorySlug ? (
              <Link
                href={`/category/${product.categorySlug}`}
                className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
              >
                {product.category}
              </Link>
            ) : (
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                {product.category}
              </span>
            )}
            {product.badge === "New" ? <Badge variant="outline">New</Badge> : null}
          </div>

          <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-2xl font-semibold tabular-nums">
              {formatCurrency(displayPriceCents)}
            </span>
            {displayCompareAt && displayCompareAt > displayPriceCents ? (
              <span className="text-base tabular-nums text-muted-foreground line-through">
                {formatCurrency(displayCompareAt)}
              </span>
            ) : null}
            {discount ? <Badge variant="sale">{discount}% off</Badge> : null}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Inclusive of all taxes
            {savingsCents > 0 ? ` · You save ${formatCurrency(savingsCents)}` : ""}
            {showFromPrice ? " · Price varies by option" : ""}
          </p>

          <p className="mt-5 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          {showVariants ? (
            <div className="mt-6">
              <OptionVariantSelector
                optionGroups={storefrontOptionGroups}
                variants={product.variants}
                selectedVariantId={selectedVariantId}
                onSelectVariant={(id) => setSelectedVariantId(id || null)}
              />
            </div>
          ) : null}

          <div className="mt-6" aria-live="polite">
            {!variantResolved ? (
              <p className="text-sm text-muted-foreground">
                Select options to see availability.
              </p>
            ) : inStock ? (
              <p
                className={cn(
                  "flex items-center gap-1.5 text-sm font-medium",
                  lowStock ? "text-sale" : "text-success",
                )}
              >
                <Check className="size-4" aria-hidden />
                {lowStock ? `Only ${stockLeft} left in stock` : "In stock — ready to ship"}
              </p>
            ) : (
              <p className="text-sm font-medium text-sale">
                Currently unavailable in this option
              </p>
            )}
          </div>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex items-center rounded-md border border-input">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus className="size-4" />
              </Button>
              <span
                className="min-w-10 text-center text-sm font-medium tabular-nums"
                aria-live="polite"
                aria-label={`Quantity ${quantity}`}
              >
                {quantity}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Increase quantity"
                disabled={quantity >= maxQty}
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              >
                <Plus className="size-4" />
              </Button>
            </div>
            <div ref={ctaRef} className="flex-1">
              <AddToCartButton
                disabled={!canAddToCart}
                onClick={handleAddToCart}
                className="h-11 w-full text-base"
              />
            </div>
          </div>

          <ul className="mt-6 space-y-3 rounded-xl border border-border bg-card p-4 text-sm">
            <li className="flex items-start gap-3">
              <Truck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <span>
                <strong className="font-medium">Free delivery</strong> on orders over{" "}
                {formatCurrency(FREE_SHIPPING_THRESHOLD_MINOR)}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <RotateCcw className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <span>
                <strong className="font-medium">Easy returns</strong> —{" "}
                <Link
                  href="/policies/return-policy"
                  className="underline underline-offset-2 hover:text-accent"
                >
                  see return policy
                </Link>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <span>
                <strong className="font-medium">Secure checkout</strong> with encrypted
                payments
              </span>
            </li>
          </ul>

          <div className="mt-6 border-t border-border">
            <Disclosure title="Product details" defaultOpen>
              <p>{product.description}</p>
            </Disclosure>
            <Disclosure title="Shipping & returns">
              <p>
                Orders are dispatched within 1–2 business days and typically arrive in
                5–7 business days across India. Delivery is free over{" "}
                {formatCurrency(FREE_SHIPPING_THRESHOLD_MINOR)}; otherwise a flat fee
                applies at checkout. Unused items can be returned within the return
                window — see our{" "}
                <Link
                  href="/policies/return-policy"
                  className="underline underline-offset-2"
                >
                  return policy
                </Link>
                .
              </p>
            </Disclosure>
          </div>
        </div>
      </div>

      {/* Mobile sticky add-to-bag */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur transition-transform duration-200 lg:hidden",
          ctaVisible ? "translate-y-full" : "translate-y-0",
        )}
        aria-hidden={ctaVisible}
      >
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{product.name}</p>
            <p className="text-sm font-semibold tabular-nums">
              {formatCurrency(displayPriceCents)}
            </p>
          </div>
          <AddToCartButton
            disabled={!canAddToCart}
            onClick={handleAddToCart}
            className="h-11 px-6"
          />
        </div>
      </div>
    </>
  );
}
