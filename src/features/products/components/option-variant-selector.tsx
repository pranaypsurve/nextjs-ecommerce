"use client";

import { useMemo, useState } from "react";

import {
  defaultSelectionForVariants,
  isOptionValueAvailable,
  resolveVariantFromSelection,
  selectionComplete,
  selectionFromVariant,
} from "@/features/products/lib/variant-option-availability";
import { cn } from "@/lib/utils";
import type {
  ProductOptionGroup,
  ProductVariant,
} from "@/features/products/types";

type OptionVariantSelectorProps = {
  optionGroups: ProductOptionGroup[];
  variants: ProductVariant[];
  selectedVariantId: string | null;
  onSelectVariant: (variantId: string) => void;
};

export function OptionVariantSelector({
  optionGroups,
  variants,
  selectedVariantId,
  onSelectVariant,
}: OptionVariantSelectorProps) {
  const selected = variants.find((v) => v.id === selectedVariantId);

  const defaultPicked = useMemo(
    () => defaultSelectionForVariants(variants, optionGroups),
    [variants, optionGroups],
  );

  const [picked, setPicked] =
    useState<Record<string, string | undefined>>(defaultPicked);

  // Follow the externally selected variant (adjust state during render).
  const [syncedVariantId, setSyncedVariantId] = useState(selectedVariantId);
  if (syncedVariantId !== selectedVariantId) {
    setSyncedVariantId(selectedVariantId);
    if (selected) {
      setPicked(selectionFromVariant(selected, optionGroups));
    }
  }

  function applyPick(next: Record<string, string | undefined>) {
    setPicked(next);
    if (!selectionComplete(optionGroups, next)) {
      onSelectVariant("");
      return;
    }
    const match = resolveVariantFromSelection(variants, optionGroups, next);
    onSelectVariant(match?.id ?? "");
  }

  const allPicked = selectionComplete(optionGroups, picked);
  const resolved = allPicked
    ? resolveVariantFromSelection(variants, optionGroups, picked)
    : undefined;
  const unavailable = allPicked && !resolved;
  const resolvedOutOfStock = Boolean(resolved && resolved.stock <= 0);

  return (
    <div className="space-y-5">
      {optionGroups.map((group) => {
        const pickedLabel = picked[group.title];
        const visibleValues = group.values.filter((val) =>
          isOptionValueAvailable(variants, group.title, val.value, picked),
        );

        if (visibleValues.length === 0) {
          return null;
        }

        return (
          <div key={group.id}>
            <p className="mb-2 text-sm font-medium">
              {group.title}
              {pickedLabel ? (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  — {pickedLabel}
                </span>
              ) : null}
            </p>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label={group.title}
            >
              {visibleValues.map((val) => {
                const active = picked[group.title] === val.value;
                return (
                  <button
                    key={val.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      applyPick({ ...picked, [group.title]: val.value })
                    }
                    className={cn(
                      "min-w-12 rounded-md border px-3 py-2 text-sm font-medium transition-all duration-200",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:bg-accent",
                    )}
                  >
                    {val.value}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {unavailable ? (
        <p className="text-sm text-destructive" role="status">
          This combination is not available.
        </p>
      ) : resolvedOutOfStock ? (
        <p className="text-sm text-muted-foreground" role="status">
          Selected variant is out of stock.
        </p>
      ) : null}
    </div>
  );
}