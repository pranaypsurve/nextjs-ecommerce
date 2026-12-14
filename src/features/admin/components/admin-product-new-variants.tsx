"use client";

import type { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AdminOptionDimension } from "@/features/admin/repositories/catalog";

type AdminProductNewVariantsProps = {
  productSlug: string;
  optionDimensions: AdminOptionDimension[];
  draftKeys: string[];
  onAdd: () => void;
  onRemove: (key: string) => void;
};

function slugPart(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export function AdminProductNewVariants({
  productSlug,
  optionDimensions,
  draftKeys,
  onAdd,
  onRemove,
}: AdminProductNewVariantsProps) {
  const usesOptions = optionDimensions.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={onAdd}>
          <Plus className="size-4" aria-hidden />
          Add variant
        </Button>
        <p className="text-xs text-muted-foreground">
          New SKUs are created when you save the product.
        </p>
      </div>

      {draftKeys.length > 0 ? (
        <ul className="space-y-3">
          {draftKeys.map((key, index) => (
            <li
              key={key}
              className="rounded-xl border border-dashed border-accent/40 bg-accent/5 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-foreground">
                  New variant {index + 1}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => onRemove(key)}
                  aria-label="Remove new variant"
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </div>

              <div className="mt-3 grid gap-3">
                {usesOptions ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {optionDimensions.map((dim) => (
                      <div key={dim.optionId} className="space-y-1.5">
                        <Label
                          htmlFor={`new_${key}_opt_${dim.optionId}`}
                          className="text-xs text-muted-foreground"
                        >
                          {dim.label} *
                        </Label>
                        <select
                          id={`new_${key}_opt_${dim.optionId}`}
                          name={`new_${key}_opt_${dim.optionId}`}
                          required
                          defaultValue=""
                          className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                          onChange={(e) => {
                            const form = e.currentTarget.form;
                            if (!form) {
                              return;
                            }
                            const skuInput = form.elements.namedItem(
                              `new_${key}_sku`,
                            ) as HTMLInputElement | null;
                            if (!skuInput || skuInput.dataset.touched === "1") {
                              return;
                            }
                            const parts = optionDimensions
                              .map((d) => {
                                const el = form.elements.namedItem(
                                  `new_${key}_opt_${d.optionId}`,
                                ) as HTMLSelectElement | null;
                                const label = d.values.find(
                                  (v) => v.id === el?.value,
                                )?.value;
                                return label ? slugPart(label) : "";
                              })
                              .filter(Boolean);
                            if (parts.length === optionDimensions.length) {
                              skuInput.value = [productSlug, ...parts].join("-");
                              const titleInput = form.elements.namedItem(
                                `new_${key}_title`,
                              ) as HTMLInputElement | null;
                              if (titleInput && !titleInput.value.trim()) {
                                titleInput.value = optionDimensions
                                  .map((d) => {
                                    const el = form.elements.namedItem(
                                      `new_${key}_opt_${d.optionId}`,
                                    ) as HTMLSelectElement | null;
                                    return (
                                      d.values.find((v) => v.id === el?.value)
                                        ?.value ?? ""
                                    );
                                  })
                                  .filter(Boolean)
                                  .join(" / ");
                              }
                            }
                          }}
                        >
                          <option value="" disabled>
                            Select {dim.label.toLowerCase()}
                          </option>
                          {dim.values.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.value}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Size" htmlFor={`new_${key}_size`} required>
                      <Input
                        id={`new_${key}_size`}
                        name={`new_${key}_size`}
                        required
                        placeholder="e.g. M"
                        className="h-9"
                      />
                    </Field>
                    <Field label="Color" htmlFor={`new_${key}_color`} required>
                      <Input
                        id={`new_${key}_color`}
                        name={`new_${key}_color`}
                        required
                        placeholder="e.g. Maroon"
                        className="h-9"
                      />
                    </Field>
                  </div>
                )}

                <Field label="Display title" htmlFor={`new_${key}_title`} required>
                  <Input
                    id={`new_${key}_title`}
                    name={`new_${key}_title`}
                    required
                    placeholder="e.g. M / Maroon"
                    className="h-9"
                  />
                </Field>
                <Field label="SKU" htmlFor={`new_${key}_sku`} required>
                  <Input
                    id={`new_${key}_sku`}
                    name={`new_${key}_sku`}
                    required
                    className="h-9 font-mono"
                    onInput={(e) => {
                      e.currentTarget.dataset.touched = "1";
                    }}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <Field label="INR (₹)" htmlFor={`new_${key}_price_inr`} required>
                    <Input
                      id={`new_${key}_price_inr`}
                      name={`new_${key}_price_inr`}
                      type="number"
                      min={0}
                      step={0.01}
                      required
                      className="h-9 tabular-nums"
                    />
                  </Field>
                  <Field label="USD ($)" htmlFor={`new_${key}_price_usd`}>
                    <Input
                      id={`new_${key}_price_usd`}
                      name={`new_${key}_price_usd`}
                      type="number"
                      min={0}
                      step={0.01}
                      className="h-9 tabular-nums"
                    />
                  </Field>
                  <Field label="Stock" htmlFor={`new_${key}_stock`} required>
                    <Input
                      id={`new_${key}_stock`}
                      name={`new_${key}_stock`}
                      type="number"
                      min={0}
                      step={1}
                      defaultValue={0}
                      required
                      className="h-9 tabular-nums"
                    />
                  </Field>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Field({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-xs text-muted-foreground">
        {label}
        {required ? " *" : ""}
      </Label>
      {children}
    </div>
  );
}