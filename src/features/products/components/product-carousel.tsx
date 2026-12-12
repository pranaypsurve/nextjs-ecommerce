import { ProductCard } from "@/features/products/components/product-card";
import type { Product } from "@/features/products/types";
import { cn } from "@/lib/utils";

type ProductCarouselProps = {
  products: Product[];
  className?: string;
  /** Leading cards marked as LCP candidates. */
  priorityCount?: number;
};

export function ProductCarousel({
  products,
  className,
  priorityCount = 2,
}: ProductCarouselProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "-mx-4 overflow-x-auto overscroll-x-contain px-4 sm:-mx-6 sm:px-6",
        className,
      )}
    >
      <ul className="flex w-max gap-4 pb-2 sm:gap-5">
        {products.map((product, index) => (
          <li
            key={product.id}
            className="w-[min(72vw,220px)] shrink-0 sm:w-[240px] lg:w-[260px]"
          >
            <ProductCard product={product} priority={index < priorityCount} />
          </li>
        ))}
      </ul>
    </div>
  );
}