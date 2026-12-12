"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ChevronLeft, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCsrfToken } from "@/components/csrf-provider";
import { createProductAction } from "@/features/admin/actions/catalog";
import {
  AdminProductOptionsBuilder,
  type WizardOptionRow,
} from "@/features/admin/components/admin-product-options-builder";
import { AdminVariantMatrixEditor } from "@/features/admin/components/admin-variant-matrix-editor";
import { PRODUCT_BADGE_OPTIONS } from "@/features/admin/constants";
import { buildPublishPayloadFromWizard } from "@/features/admin/lib/build-publish-payload";
import { resolveSelectionsFromWizardRows } from "@/features/admin/lib/build-publish-payload";
import {
  buildMatrixFromDimensions,
  emptyMatrixRows,
  matrixListEquivalent,
  mergeMatrixRows,
  priceKey,
  type MatrixRowState,
} from "@/features/admin/lib/product-options-matrix";
import {
  buildDefaultVariantDraft,
  groupOptionValueSelections,
} from "@/features/admin/lib/parse-variant-options";
import type { AdminProductOption } from "@/features/admin/repositories/catalog";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: "details", label: "Details" },
  { id: "organize", label: "Organize" },
  { id: "variants", label: "Variants" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

type CategoryOption = { value: string; label: string };

type RegionOption = { id: string; name: string; currencyCode: string };

export function AdminCreateProductWizard({
  categories,
  productOptions,
  regions,
}: {
  categories: CategoryOption[];
  productOptions: AdminProductOption[];
  regions: RegionOption[];
}) {
  const csrf = useCsrfToken();
  const [step, setStep] = useState<StepId>("details");
  const [hasVariants, setHasVariants] = useState(false);
  const [optionRows, setOptionRows] = useState<WizardOptionRow[]>([]);
  const [matrixRows, setMatrixRows] = useState<MatrixRowState[]>([]);
  const publishPayloadRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [badge, setBadge] = useState("");
  const [priceCents, setPriceCents] = useState("");

  const slugPreview = slug.trim() || name.trim().toLowerCase().replace(/\s+/g, "-");
  const priceMajor = Number.parseFloat(priceCents) || 0;

  const priceColumns = useMemo(() => {
    if (regions.length === 0) {
      return [{ key: priceKey("INR"), label: "INR" }];
    }
    return regions.map((r) => ({
      key: priceKey(r.currencyCode, r.id),
      label: `${r.name} (${r.currencyCode})`,
    }));
  }, [regions]);

  const optionOrder = useMemo(
    () =>
      optionRows.map((row) =>
        row.mode === "existing" && row.existingOptionId
          ? row.existingOptionId
          : `new:${row.key}`,
      ),
    [optionRows],
  );

  const regionList = useMemo(
    () => regions.map((r) => ({ id: r.id, currencyCode: r.currencyCode })),
    [regions],
  );

  const generatedMatrix = useMemo((): MatrixRowState[] => {
    if (!slugPreview) {
      return emptyMatrixRows();
    }

    const stock = 0;
    if (!hasVariants) {
      const draft = buildDefaultVariantDraft({ slug: slugPreview, stock });
      const priceAmounts: Record<string, number> = {};
      for (const col of priceColumns) {
        priceAmounts[col.key] = priceMajor;
      }
      return [
        {
          ...draft,
          signature: "default",
          shouldCreate: true,
          priceAmounts,
          manageInventory: true,
          weight: "",
          hsCode: "",
        },
      ];
    }

    const selections = resolveSelectionsFromWizardRows(
      productOptions,
      optionRows,
    );
    const dimensions = groupOptionValueSelections(selections, optionOrder);
    if (dimensions.length === 0) {
      return emptyMatrixRows();
    }

    return buildMatrixFromDimensions({
      slug: slugPreview,
      stock,
      dimensions,
      defaultPriceMajor: priceMajor,
      regions: regionList,
    });
  }, [
    hasVariants,
    optionRows,
    optionOrder,
    slugPreview,
    priceMajor,
    priceColumns,
    regionList,
    productOptions,
  ]);

  // Re-sync the editable matrix when its inputs change. Done during render
  // (not in an effect) so React discards the stale render and avoids a cascade.
  const [syncedMatrix, setSyncedMatrix] = useState(generatedMatrix);
  if (syncedMatrix !== generatedMatrix) {
    setSyncedMatrix(generatedMatrix);
    if (generatedMatrix.length === 0) {
      if (matrixRows.length !== 0) {
        setMatrixRows(emptyMatrixRows());
      }
    } else {
      const merged = mergeMatrixRows(matrixRows, generatedMatrix);
      if (!matrixListEquivalent(matrixRows, merged)) {
        setMatrixRows(merged);
      }
    }
  }

  const stepIndex = STEPS.findIndex((s) => s.id === step);

  function goNext() {
    const next = STEPS[stepIndex + 1];
    if (next) {
      setStep(next.id);
    }
  }

  function goBack() {
    const prev = STEPS[stepIndex - 1];
    if (prev) {
      setStep(prev.id);
    }
  }

  function fillPublishPayload(nextStatus: "ACTIVE" | "DRAFT") {
    const payload = buildPublishPayloadFromWizard({
      title: name.trim(),
      handle: slugPreview,
      description: description.trim(),
      status: nextStatus === "ACTIVE" ? "published" : "draft",
      enableVariants: hasVariants,
      optionRows,
      matrixRows,
    });
    if (publishPayloadRef.current) {
      publishPayloadRef.current.value = JSON.stringify(payload);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <header className="flex flex-col gap-4 border-b border-border pb-4 sm:pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="-ml-2 mb-2 gap-1 text-muted-foreground"
          >
            <Link href="/admin/products">
              <ChevronLeft className="size-4" aria-hidden />
              Products
            </Link>
          </Button>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl lg:text-3xl">
            Create product
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Options and matrix define which SKUs exist on the storefront — only
            checked variants are sold.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          {step !== "variants" ? (
            <Button type="button" size="sm" onClick={goNext}>
              Continue
            </Button>
          ) : null}
        </div>
      </header>

      <div className="grid min-h-0 flex-1 gap-6 lg:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)] lg:gap-8">
        <nav
          className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible"
          aria-label="Create product steps"
        >
          {STEPS.map((item, index) => {
            const active = item.id === step;
            const done = index < stepIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(item.id)}
                className={cn(
                  "shrink-0 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors lg:w-full",
                  active
                    ? "border-primary bg-primary/5 text-foreground ring-1 ring-primary"
                    : done
                      ? "border-border bg-card text-foreground"
                      : "border-transparent text-muted-foreground hover:bg-muted/60",
                )}
              >
                <span className="text-xs text-muted-foreground">
                  Step {index + 1}
                </span>
                <span className="mt-0.5 block">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <form
          id="admin-create-product-form"
          action={createProductAction}
          className="flex min-h-0 min-w-0 flex-1 flex-col gap-6"
        >
        <input type="hidden" name="csrf" value={csrf} />
        <input ref={publishPayloadRef} type="hidden" name="publishPayload" defaultValue="" />
        <input type="hidden" name="categoryId" value={categoryId} />
        <input type="hidden" name="badge" value={badge} />
        <input type="hidden" name="imageUrl" value={imageUrl} />
        <div className={step === "details" ? "space-y-6" : "hidden"}>
          <Section title="General" description="Title, handle, description, media.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" required className="sm:col-span-2">
                <Input
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Field>
              <Field label="Handle">
                <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={slugPreview} />
              </Field>
              <Field label="Media URL">
                <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/products/your-image.jpg (optional)" />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </Field>
            </div>
          </Section>
        </div>

        <div className={step === "organize" ? "space-y-6" : "hidden"}>
          <Section title="Organize" description="Category, badge, publish status.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category">
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">—</option>
                  {categories.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Badge">
                <select
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">None</option>
                  {PRODUCT_BADGE_OPTIONS.filter((o) => o.value).map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Section>
        </div>

        <div className={step === "variants" ? "space-y-6" : "hidden"}>
          <Section title="Variants" description="Product-specific options and generated SKUs.">
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4">
              <input
                type="checkbox"
                checked={hasVariants}
                onChange={(e) => setHasVariants(e.target.checked)}
                className="mt-1 size-4"
              />
              <span>
                <span className="block text-sm font-medium">This product has variants</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  When off, we create one default SKU with a single option value.
                </span>
              </span>
            </label>

            {hasVariants ? (
              <div className="mt-6">
                <AdminProductOptionsBuilder
                  catalogOptions={productOptions}
                  rows={optionRows}
                  onChange={setOptionRows}
                />
              </div>
            ) : null}
          </Section>

          <Section title="Base price" description="Default in ₹ (rupees); copied into the matrix per region.">
            <Field label="List price (INR ₹)" required>
              <Input
                name="priceCents"
                type="number"
                min={0}
                step={0.01}
                value={priceCents}
                onChange={(e) => setPriceCents(e.target.value)}
                placeholder="e.g. 1500"
                required
              />
              <p className="text-xs text-muted-foreground">
                Stored as paise internally; enter rupees here (1500 = ₹1,500).
              </p>
            </Field>
          </Section>

          <Section title="Variant matrix" description="Check rows to create, edit SKU, stock, and prices.">
            {matrixRows.length === 0 ? (
              <InfoBox>Add options and values to generate combinations.</InfoBox>
            ) : (
              <AdminVariantMatrixEditor
                rows={matrixRows}
                priceColumns={priceColumns}
                onChange={setMatrixRows}
              />
            )}
          </Section>
        </div>

        <div className="sticky bottom-0 z-10 -mb-4 mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/90 py-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/75 sm:-mb-6">
          <Button type="button" variant="ghost" asChild>
            <Link href="/admin/products">Cancel</Link>
          </Button>
          <div className="flex flex-wrap gap-2">
            {stepIndex > 0 ? (
              <Button type="button" variant="outline" onClick={goBack}>
                Back
              </Button>
            ) : null}
            {step !== "variants" ? (
              <Button type="button" onClick={goNext}>
                Continue
              </Button>
            ) : (
              <>
                <Button
                  type="submit"
                  variant="secondary"
                  onMouseDown={() => fillPublishPayload("DRAFT")}
                >
                  Save as draft
                </Button>
                <Button
                  type="submit"
                  onMouseDown={() => fillPublishPayload("ACTIVE")}
                >
                  Publish product
                </Button>
              </>
            )}
          </div>
        </div>
        </form>
      </div>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card shadow-sm">
      <div className="border-b px-5 py-4 sm:px-6">
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
    </section>
  );
}

function Field({
  label,
  required,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-sm font-medium">
        {label}
        {required ? " *" : null}
      </Label>
      {children}
    </div>
  );
}

function InfoBox({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2 rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{children}</p>
    </div>
  );
}
