import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { storeContainer } from "@/components/store/store-chrome";
import type { HomeTile } from "@/features/products/data/home-collections";
import { cn } from "@/lib/utils";

type HomeCollectionTilesProps = {
  id?: string;
  title: string;
  tiles: HomeTile[];
  variant?: "weave" | "occasion";
};

export function HomeCollectionTiles({
  id,
  title,
  tiles,
  variant = "weave",
}: HomeCollectionTilesProps) {
  return (
    <section id={id} className={cn(storeContainer, "pb-12 sm:pb-16")}>
      <p className="text-center text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
        {title}
      </p>
      <ul
        className={cn(
          "mt-6 grid gap-3 sm:gap-4",
          variant === "weave"
            ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
            : "grid-cols-2 lg:grid-cols-4",
        )}
      >
        {tiles.map((tile) => (
          <li key={tile.name}>
            <Link
              href={tile.href}
              className={cn(
                "group flex h-full flex-col justify-center rounded-xl border border-border/80 bg-card px-4 py-5 text-center transition hover:border-accent/40 hover:shadow-sm",
                variant === "occasion" && "min-h-[5.5rem] bg-secondary/50",
              )}
            >
              <span className="font-display text-base leading-tight sm:text-lg">
                {tile.name}
              </span>
              {tile.subtitle ? (
                <span className="mt-1 text-xs text-muted-foreground">{tile.subtitle}</span>
              ) : null}
              <ArrowRight
                className="mx-auto mt-2 size-4 text-muted-foreground opacity-0 transition group-hover:opacity-100"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}