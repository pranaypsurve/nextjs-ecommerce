"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { optimizedImageUrl } from "@/features/products/lib/product-image";
import { cn } from "@/lib/utils";

type ProductGalleryProps = {
  images: string[];
  name: string;
};

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const count = images.length;
  const go = (delta: number) => setActive((i) => (i + delta + count) % count);

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse lg:gap-4">
      <div
        className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-muted lg:flex-1"
        role="group"
        aria-roledescription="carousel"
        aria-label={`${name} images`}
      >
        <Image
          key={images[active]}
          src={optimizedImageUrl(images[active]!, "gallery")}
          alt={count > 1 ? `${name} — image ${active + 1} of ${count}` : name}
          fill
          priority={active === 0}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
        {count > 1 ? (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => go(-1)}
              className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow ring-1 ring-border transition hover:bg-background lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => go(1)}
              className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow ring-1 ring-border transition hover:bg-background lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
            <p className="absolute bottom-3 right-3 rounded-full bg-background/90 px-2.5 py-1 text-xs tabular-nums ring-1 ring-border">
              {active + 1} / {count}
            </p>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <ul
          className="flex gap-2.5 overflow-x-auto scrollbar-none lg:w-20 lg:flex-col lg:overflow-y-auto"
          aria-label="Image thumbnails"
        >
          {images.map((src, index) => (
            <li key={`${src}-${index}`} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show image ${index + 1}`}
                aria-current={active === index}
                className={cn(
                  "relative block size-16 overflow-hidden rounded-lg bg-muted ring-offset-2 transition lg:size-20",
                  active === index
                    ? "ring-2 ring-primary"
                    : "opacity-70 ring-1 ring-border hover:opacity-100",
                )}
              >
                <Image
                  src={optimizedImageUrl(src, "thumb")}
                  alt=""
                  fill
                  loading="lazy"
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
