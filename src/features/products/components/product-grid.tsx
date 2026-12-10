import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ProductCard } from "@/features/products/components/product-card";
import type { Product } from "@/features/products/types";
import { cn } from "@/lib/utils";

type ProductGridProps = {
  products: Product[];
  className?: string;
  /** Number of leading cards treated as LCP candidates. */
  priorityCount?: number;
  columns?: "default" | "compact";
};

export function ProductGrid({
  products,
  className,
  priorityCount = 0,
  columns = "default",
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
        <p className="font-display text-xl">No products found</p>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Try changing or clearing your filters, or explore the full collection.
        </p>
        <Button asChild className="mt-5" variant="outline">
          <Link href="/products">View all products</Link>
        </Button>
      </div>
    );
  }

  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:gap-x-6",
        columns === "default" && "xl:grid-cols-4",
        className,
      )}
    >
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} priority={index < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
