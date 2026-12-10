"use client";

import { Plus } from "lucide-react";

import { useCart } from "@/features/cart/components/cart-provider";
import { cn } from "@/lib/utils";

type QuickAddButtonProps = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  variant: {
    id: string;
    size: string;
    color: string;
    priceCents: number;
  };
  className?: string;
};

export function QuickAddButton({
  productId,
  slug,
  name,
  image,
  variant,
  className,
}: QuickAddButtonProps) {
  const { addItem } = useCart();

  return (
    <button
      type="button"
      aria-label={`Add ${name} to bag`}
      onClick={() =>
        addItem({
          productId,
          slug,
          name,
          image,
          priceCents: variant.priceCents,
          quantity: 1,
          variantId: variant.id,
          size: variant.size,
          color: variant.color,
        })
      }
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-full bg-background/95 text-foreground shadow-md ring-1 ring-border transition hover:bg-primary hover:text-primary-foreground focus-visible:opacity-100",
        className,
      )}
    >
      <Plus className="size-5" aria-hidden />
    </button>
  );
}
