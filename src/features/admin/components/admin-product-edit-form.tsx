"use client";

import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import Link from "next/link";
import { Layers, Package } from "lucide-react";

import { useCsrfToken } from "@/components/csrf-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { updateProductAction } from "@/features/admin/actions/catalog";
import { AdminProductNewVariants } from "@/features/admin/components/admin-product-new-variants";
import { AdminProductVariantPricing } from "@/features/admin/components/admin-product-variant-pricing";
import {
  PRODUCT_BADGE_OPTIONS,
  PUBLISH_STATUS_OPTIONS,
} from "@/features/admin/constants";
import type { AdminProductForEdit } from "@/features/admin/repositories/catalog";
import { primaryProductImage } from "@/features/products/lib/product-image";
import { formatAdminMoney } from "@/lib/money/admin-display";
import {
  inrMinorToMajorInput,
  usdMinorToMajorInput,
} from "@/lib/money/parse-admin-price";
type CategoryOption = { value: string; label: string };

type AdminProductEditFormProps = {
  product: AdminProductForEdit;
  categories: CategoryOption[];
};

export function AdminProductEditForm({
  product,
  categories,
}: AdminProductEditFormProps) {
  const csrf = useCsrfToken();
  const [newVariantKeys, setNewVariantKeys] = useState<string[]>([]);
  const addNewVariant = useCallback(() => {
    setNewVariantKeys((keys) => [...keys, crypto.randomUUID()]);
  }, []);
  const removeNewVariant = useCallback((key: string) => {
    setNewVariantKeys((keys) => keys.filter((k) => k !== key));
  }, []);
  const multiVariant = product.variants.length > 1 || newVariantKeys.length > 0;
  const previewSrc = primaryProductImage(
    product.imageUrl ? [product.imageUrl] : [],
  );

  return (
    <form
      id="admin-product-edit-form"
      action={updateProductAction}
      className="flex w-full min-w-0 flex-col gap-6 pb-24 sm:pb-28"
    >
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="id" value={product.id} />
      <input
        type="hidden"
        name="variantIds"
        value={product.variants.map((v) => v.id).join(",")}
      />
      <input type="hidden" name="newVariantKeys" value={newVariantKeys.join(",")} />

      <div className="grid w-full min-w-0 gap-6 xl:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)] xl:gap-8">
        <Card className="h-fit w-full min-w-0 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Package className="size-5" aria-hidden />
              Product details
            </CardTitle>
            <CardDescription>
              Title, merchandising, and publish settings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label="Product name" htmlFor="name" required>
              <Input id="name" name="name" defaultValue={product.name} required />
            </Field>
            <Field label="Handle (slug)" htmlFor="slug" required>
              <Input id="slug" name="slug" defaultValue={product.slug} required />
            </Field>
            <Field label="Description" htmlFor="description">
              <textarea
                id="description"
                name="description"
                rows={4}
                defaultValue={product.description}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Image URL" htmlFor="imageUrl">
              <Input
                id="imageUrl"
                name="imageUrl"
                defaultValue={product.imageUrl}
                placeholder="/products/your-image.jpg or leave empty"
              />
            </Field>
            <div className="aspect-square w-full max-w-[12rem] overflow-hidden rounded-lg border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewSrc}
                alt=""
                className="size-full object-cover"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Badge" htmlFor="badge">
                <select
                  id="badge"
                  name="badge"
                  defaultValue={product.badge ?? ""}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {PRODUCT_BADGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Status" htmlFor="status" required>
                <select
                  id="status"
                  name="status"
                  defaultValue={product.status}
                  required
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {PUBLISH_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Category" htmlFor="categoryId">
              <select
                id="categoryId"
                name="categoryId"
                defaultValue={product.categoryId ?? ""}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">— None —</option>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>

            {!multiVariant && product.variants[0] ? (
              <>
                <Separator />
                <p className="text-xs text-muted-foreground">
                  Single-SKU product — optional strikethrough price in rupees.
                  Sale price is on the variant row.
                </p>
                <input
                  type="hidden"
                  name="priceCents"
                  value={product.variants[0].priceInrMinor}
                />
                <Field
                  label="Compare-at (₹)"
                  htmlFor="compareAtCents"
                >
                  <Input
                    id="compareAtCents"
                    name="compareAtCents"
                    type="number"
                    min={0}
                    step={0.01}
                    defaultValue={
                      product.compareAtCents != null
                        ? inrMinorToMajorInput(product.compareAtCents)
                        : ""
                    }
                  />
                </Field>
              </>
            ) : (
              <>
                <input type="hidden" name="priceCents" value={product.priceCents} />
                <input
                  type="hidden"
                  name="compareAtCents"
                  value={product.compareAtCents ?? ""}
                />
                <p className="rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground">
                  Storefront “from” price:{" "}
                  <span className="font-medium text-foreground">
                    {formatAdminMoney(product.priceCents)}
                  </span>{" "}
                  — synced from lowest variant INR price when you save.
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="w-full min-w-0 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Layers className="size-5" aria-hidden />
              Variants & pricing
            </CardTitle>
            <CardDescription>
              {product.variants.length} SKU
              {product.variants.length === 1 ? "" : "s"} — stock and per-variant
              prices in rupees / US dollars (storefront uses region PriceSet when
              present).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex min-w-0 flex-col gap-4">
            {product.optionGroups.length > 0 ? (
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {product.optionGroups.map((group) => (
                  <div
                    key={group.title}
                    className="rounded-md border bg-muted/40 px-3 py-2"
                  >
                    <p className="text-xs font-medium text-muted-foreground">
                      {group.title}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {group.values.map((val) => (
                        <Badge key={val} variant="secondary" className="text-xs">
                          {val}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No structured options — variants use size / color columns.
              </p>
            )}

            {product.variants.length > 0 ? (
              <div className="min-w-0 rounded-xl border border-border bg-muted/20 p-2 sm:p-3">
                <AdminProductVariantPricing variants={product.variants} />
              </div>
            ) : (
              <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                No variants yet — add one below, then save.
              </p>
            )}

            <AdminProductNewVariants
              productSlug={product.slug}
              optionDimensions={product.optionDimensions}
              draftKeys={newVariantKeys}
              onAdd={addNewVariant}
              onRemove={removeNewVariant}
            />

            <p className="text-xs text-muted-foreground">
              To add <strong>new option values</strong> (e.g. a new size), use{" "}
              <Link href="/admin/products/create" className="underline">
                Create product
              </Link>{" "}
              flow or extend options via API. Existing order lines keep their
              variant IDs when you edit SKUs.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="sticky bottom-0 z-10 mt-2 flex flex-wrap items-center justify-end gap-2 border-t border-border bg-background/95 py-3 backdrop-blur-md supports-[backdrop-filter]:bg-background/85 sm:py-4">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/products">Cancel</Link>
        </Button>
        <Button type="submit">Save product</Button>
      </div>
    </form>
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
