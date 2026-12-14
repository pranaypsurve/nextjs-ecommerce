"use client";

import type { ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AdminProductForEdit } from "@/features/admin/repositories/catalog";
import {
  inrMinorToMajorInput,
  usdMinorToMajorInput,
} from "@/lib/money/parse-admin-price";
import { cn } from "@/lib/utils";

type Variant = AdminProductForEdit["variants"][number];

type AdminProductVariantPricingProps = {
  variants: Variant[];
};

export function AdminProductVariantPricing({
  variants,
}: AdminProductVariantPricingProps) {
  if (variants.length === 0) {
    return (
      <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
        No variants on this product.
      </p>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {variants.map((variant) => (
          <li
            key={variant.id}
            className="rounded-xl border border-border bg-background p-4 shadow-sm"
          >
            <VariantFields variant={variant} layout="stacked" />
          </li>
        ))}
      </ul>

      <div className="-mx-1 hidden min-w-0 overflow-x-auto px-1 md:block">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm lg:min-w-[44rem]">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th
                scope="col"
                className="px-3 py-2.5 font-medium text-muted-foreground"
              >
                Variant
              </th>
              <th
                scope="col"
                className="px-3 py-2.5 font-medium text-muted-foreground"
              >
                SKU
              </th>
              <th
                scope="col"
                className="w-28 px-3 py-2.5 font-medium text-muted-foreground"
              >
                INR (₹)
              </th>
              <th
                scope="col"
                className="w-28 px-3 py-2.5 font-medium text-muted-foreground"
              >
                USD ($)
              </th>
              <th
                scope="col"
                className="w-24 px-3 py-2.5 font-medium text-muted-foreground"
              >
                Stock
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {variants.map((variant) => (
              <tr key={variant.id} className="align-top hover:bg-muted/30">
                <td className="px-3 py-3">
                  <VariantFields variant={variant} layout="table-variant" />
                </td>
                <td className="px-3 py-3">
                  <VariantFields variant={variant} layout="table-sku" />
                </td>
                <td className="px-3 py-3">
                  <VariantFields variant={variant} layout="table-inr" />
                </td>
                <td className="px-3 py-3">
                  <VariantFields variant={variant} layout="table-usd" />
                </td>
                <td className="px-3 py-3">
                  <VariantFields variant={variant} layout="table-stock" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

type FieldLayout =
  | "stacked"
  | "table-variant"
  | "table-sku"
  | "table-inr"
  | "table-usd"
  | "table-stock";

function VariantFields({
  variant,
  layout,
}: {
  variant: Variant;
  layout: FieldLayout;
}) {
  if (layout === "stacked") {
    return (
      <div className="grid gap-3">
        <p className="text-xs text-muted-foreground">{variant.optionLabel}</p>
        <FieldCell label="Display title" htmlFor={`${variant.id}_title_m`}>
          <Input
            id={`${variant.id}_title_m`}
            name={`v_${variant.id}_title`}
            defaultValue={variant.title}
            className="h-9 text-sm"
          />
        </FieldCell>
        <FieldCell label="SKU" htmlFor={`${variant.id}_sku_m`}>
          <Input
            id={`${variant.id}_sku_m`}
            name={`v_${variant.id}_sku`}
            defaultValue={variant.sku}
            className="h-9 font-mono text-sm"
          />
        </FieldCell>
        <div className="grid grid-cols-2 gap-3">
          <FieldCell label="INR (₹)" htmlFor={`${variant.id}_inr_m`}>
            <Input
              id={`${variant.id}_inr_m`}
              name={`v_${variant.id}_price_inr`}
              type="number"
              min={0}
              step={0.01}
              defaultValue={inrMinorToMajorInput(variant.priceInrMinor)}
              className="h-9 tabular-nums"
            />
          </FieldCell>
          <FieldCell label="USD ($)" htmlFor={`${variant.id}_usd_m`}>
            <Input
              id={`${variant.id}_usd_m`}
              name={`v_${variant.id}_price_usd`}
              type="number"
              min={0}
              step={0.01}
              defaultValue={usdMinorToMajorInput(variant.priceUsdMinor)}
              placeholder="—"
              className="h-9 tabular-nums"
            />
          </FieldCell>
        </div>
        <FieldCell label="Stock" htmlFor={`${variant.id}_stock_m`}>
          <Input
            id={`${variant.id}_stock_m`}
            name={`v_${variant.id}_stock`}
            type="number"
            min={0}
            step={1}
            defaultValue={variant.stock}
            className="h-9 w-full max-w-[8rem] tabular-nums"
          />
        </FieldCell>
      </div>
    );
  }

  const inputClass = "h-8 w-full min-w-0 text-xs sm:text-sm";

  if (layout === "table-variant") {
    return (
      <>
        <Input
          name={`v_${variant.id}_title`}
          defaultValue={variant.title}
          className={cn(inputClass, "font-medium")}
          aria-label="Variant title"
        />
        <p className="mt-1 text-xs text-muted-foreground">{variant.optionLabel}</p>
      </>
    );
  }

  if (layout === "table-sku") {
    return (
      <Input
        name={`v_${variant.id}_sku`}
        defaultValue={variant.sku}
        className={cn(inputClass, "font-mono")}
        aria-label="SKU"
      />
    );
  }

  if (layout === "table-inr") {
    return (
      <Input
        name={`v_${variant.id}_price_inr`}
        type="number"
        min={0}
        step={0.01}
        defaultValue={inrMinorToMajorInput(variant.priceInrMinor)}
        className={cn(inputClass, "tabular-nums")}
        aria-label="INR price in rupees"
      />
    );
  }

  if (layout === "table-usd") {
    return (
      <Input
        name={`v_${variant.id}_price_usd`}
        type="number"
        min={0}
        step={0.01}
        defaultValue={usdMinorToMajorInput(variant.priceUsdMinor)}
        placeholder="—"
        className={cn(inputClass, "tabular-nums")}
        aria-label="USD price in dollars"
      />
    );
  }

  return (
    <Input
      name={`v_${variant.id}_stock`}
      type="number"
      min={0}
      step={1}
      defaultValue={variant.stock}
      className={cn(inputClass, "tabular-nums")}
      aria-label="Stock quantity"
    />
  );
}

function FieldCell({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-xs text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}