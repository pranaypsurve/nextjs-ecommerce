"use client";

import { useRouter } from "next/navigation";

type SortOptionItem = { value: string; label: string; href: string };

type CatalogSortSelectProps = {
  options: SortOptionItem[];
  current: string;
};

export function CatalogSortSelect({ options, current }: CatalogSortSelectProps) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="catalog-sort" className="text-sm text-muted-foreground">
        Sort
      </label>
      <select
        id="catalog-sort"
        value={current}
        onChange={(event) => {
          const next = options.find((o) => o.value === event.target.value);
          if (next) {
            router.push(next.href, { scroll: false });
          }
        }}
        className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
