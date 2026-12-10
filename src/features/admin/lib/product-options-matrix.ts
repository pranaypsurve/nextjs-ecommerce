import type { OptionDimension, VariantDraft } from "@/features/admin/lib/parse-variant-options";
import { buildVariantDraftsFromOptionValues } from "@/features/admin/lib/parse-variant-options";

export function comboSignature(optionValueIds: string[]): string {
  return [...optionValueIds].sort().join("|");
}

export type MatrixRowState = VariantDraft & {
  signature: string;
  shouldCreate: boolean;
  /** Keyed by `${currencyCode}:${regionId|null}` */
  priceAmounts: Record<string, number>;
  manageInventory: boolean;
  weight: string;
  hsCode: string;
};

function priceKey(currencyCode: string, regionId?: string | null): string {
  return regionId ? `${currencyCode.toUpperCase()}:${regionId}` : `${currencyCode.toUpperCase()}:`;
}

export function buildMatrixFromDimensions(input: {
  slug: string;
  stock: number;
  dimensions: OptionDimension[];
  defaultPriceMajor: number;
  regions: { id: string; currencyCode: string }[];
}): MatrixRowState[] {
  const drafts = buildVariantDraftsFromOptionValues({
    slug: input.slug,
    stock: input.stock,
    dimensions: input.dimensions,
  });

  return drafts.map((draft, index) => {
    const priceAmounts: Record<string, number> = {};
    for (const region of input.regions) {
      priceAmounts[priceKey(region.currencyCode, region.id)] =
        input.defaultPriceMajor;
    }
    if (input.regions.length === 0) {
      priceAmounts[priceKey("INR")] = input.defaultPriceMajor;
    }

    return {
      ...draft,
      signature: comboSignature(draft.optionValueIds),
      shouldCreate: true,
      rank: index,
      priceAmounts,
      manageInventory: true,
      weight: "",
      hsCode: "",
    };
  });
}

/** Preserve user edits when option selections change. */
export function mergeMatrixRows(
  previous: MatrixRowState[],
  next: MatrixRowState[],
): MatrixRowState[] {
  const prevBySig = new Map(previous.map((row) => [row.signature, row]));

  return next.map((row) => {
    const kept = prevBySig.get(row.signature);
    if (!kept) {
      return row;
    }
    return {
      ...row,
      sku: kept.sku,
      title: kept.title,
      stock: kept.stock,
      shouldCreate: kept.shouldCreate,
      rank: kept.rank,
      priceAmounts: { ...row.priceAmounts, ...kept.priceAmounts },
      manageInventory: kept.manageInventory,
      weight: kept.weight,
      hsCode: kept.hsCode,
    };
  });
}

export function parseMatrixPriceKey(key: string): {
  currencyCode: string;
  regionId: string | null;
} {
  const [currency, region] = key.split(":");
  return {
    currencyCode: currency?.toUpperCase() ?? "INR",
    regionId: region || null,
  };
}

export { priceKey };

export function matrixListEquivalent(
  a: MatrixRowState[],
  b: MatrixRowState[],
): boolean {
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i++) {
    const left = a[i]!;
    const right = b[i]!;
    if (
      left.signature !== right.signature ||
      left.sku !== right.sku ||
      left.title !== right.title ||
      left.stock !== right.stock ||
      left.shouldCreate !== right.shouldCreate ||
      left.rank !== right.rank
    ) {
      return false;
    }
  }
  return true;
}

const EMPTY_MATRIX: MatrixRowState[] = [];
export function emptyMatrixRows(): MatrixRowState[] {
  return EMPTY_MATRIX;
}