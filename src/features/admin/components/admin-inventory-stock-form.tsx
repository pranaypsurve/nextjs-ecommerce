"use client";

import { updateVariantInventoryAction } from "@/features/admin/actions/inventory";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCsrfToken } from "@/components/csrf-provider";
import { inrMinorToMajorInput } from "@/lib/money/parse-admin-price";

export function AdminInventoryStockForm({
  variantId,
  stock,
  priceInrMinor,
}: {
  variantId: string;
  stock: number;
  priceInrMinor: number;
}) {
  const csrf = useCsrfToken();

  return (
    <form
      action={updateVariantInventoryAction}
      className="flex min-w-[12rem] flex-col gap-2 sm:flex-row sm:items-end"
    >
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="variantId" value={variantId} />
      <label className="flex flex-col gap-1 text-xs">
        <span className="text-muted-foreground">INR (₹)</span>
        <Input
          name="priceInrMinor"
          type="number"
          min={0}
          step={0.01}
          defaultValue={inrMinorToMajorInput(priceInrMinor)}
          className="h-8 w-full min-w-[6rem] text-xs tabular-nums"
          aria-label="Variant price in rupees"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs">
        <span className="text-muted-foreground">Stock</span>
        <Input
          name="stock"
          type="number"
          min={0}
          step={1}
          defaultValue={stock}
          className="h-8 w-full min-w-[4.5rem] text-xs"
          aria-label="Stock quantity"
        />
      </label>
      <Button type="submit" size="sm" className="h-8 shrink-0">
        Save
      </Button>
    </form>
  );
}