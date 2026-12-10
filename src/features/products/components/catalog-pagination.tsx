import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

type CatalogPaginationProps = {
  page: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
};

function pageWindow(page: number, total: number): (number | "…")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set<number>([1, total, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) {
      out.push("…");
    }
    out.push(p);
  });
  return out;
}

const itemClass =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-md border border-border px-3 text-sm transition-colors";

export function CatalogPagination({
  page,
  totalPages,
  hrefForPage,
}: CatalogPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link
          href={hrefForPage(page - 1)}
          rel="prev"
          aria-label="Previous page"
          className={cn(itemClass, "hover:bg-secondary")}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </Link>
      ) : null}
      {pageWindow(page, totalPages).map((item, index) =>
        item === "…" ? (
          <span key={`gap-${index}`} className="px-1 text-muted-foreground" aria-hidden>
            …
          </span>
        ) : (
          <Link
            key={item}
            href={hrefForPage(item)}
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            className={cn(
              itemClass,
              item === page
                ? "border-primary bg-primary text-primary-foreground"
                : "hover:bg-secondary",
            )}
          >
            {item}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link
          href={hrefForPage(page + 1)}
          rel="next"
          aria-label="Next page"
          className={cn(itemClass, "hover:bg-secondary")}
        >
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}
