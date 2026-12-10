import type { WizardOptionRow } from "@/features/admin/components/admin-product-options-builder";
import type { MatrixRowState } from "@/features/admin/lib/product-options-matrix";
import { parseMatrixPriceKey } from "@/features/admin/lib/product-options-matrix";
import type { OptionValueSelection } from "@/features/admin/lib/parse-variant-options";
import type { AdminProductOption } from "@/features/admin/repositories/catalog";
import type { PublishProductInput } from "@/lib/commerce/types";

export function resolveSelectionsFromWizardRows(
  catalogOptions: AdminProductOption[],
  rows: WizardOptionRow[],
): OptionValueSelection[] {
  const selections: OptionValueSelection[] = [];

  for (const row of rows) {
    const optionId =
      row.mode === "existing" && row.existingOptionId
        ? row.existingOptionId
        : `new:${row.key}`;

    if (row.mode === "existing" && row.existingOptionId) {
      const catalog = catalogOptions.find((o) => o.id === row.existingOptionId);
      for (const valueId of row.selectedValueIds) {
        const val = catalog?.values.find((v) => v.id === valueId);
        if (val) {
          selections.push({
            id: val.id,
            value: val.value,
            optionId,
            optionLabel: row.title,
          });
        }
      }
    }

    for (const value of row.newValues) {
      selections.push({
        id: `adhoc:${row.key}:${value}`,
        value,
        optionId,
        optionLabel: row.title,
      });
    }
  }

  return selections;
}

export function buildPublishPayloadFromWizard(input: {
  title: string;
  handle: string;
  description: string;
  status: "published" | "draft";
  enableVariants: boolean;
  optionRows: WizardOptionRow[];
  matrixRows: MatrixRowState[];
}): PublishProductInput {
  const options: PublishProductInput["options"] = input.enableVariants
    ? input.optionRows.map((row) => {
        if (row.mode === "existing" && row.existingOptionId) {
          return {
            id: row.existingOptionId,
            value_ids: row.selectedValueIds,
            values: row.newValues,
          };
        }
        return { title: row.title, values: row.newValues };
      })
    : [{ title: "Style", values: ["Default"] }];

  const rows = input.enableVariants
    ? input.matrixRows.filter((r) => r.shouldCreate)
    : input.matrixRows.slice(0, 1);

  const variants = rows.map((row) => ({
    should_create: true,
    title: row.title,
    sku: row.sku,
    options: input.enableVariants
      ? row.optionsMap
      : { Style: "Default" },
    rank: row.rank,
    manage_inventory: row.manageInventory,
    stock: row.stock,
    prices: Object.entries(row.priceAmounts)
      .filter(([, amount]) => Number.isFinite(amount))
      .map(([key, amount]) => {
        const { currencyCode, regionId } = parseMatrixPriceKey(key);
        return {
          amount,
          currency_code: currencyCode.toLowerCase(),
          ...(regionId ? { region_id: regionId } : {}),
        };
      }),
    weight: row.weight ? Number.parseFloat(row.weight) : null,
    hs_code: row.hsCode || null,
  }));

  return {
    title: input.title,
    handle: input.handle,
    description: input.description,
    status: input.status,
    enable_variants: input.enableVariants,
    options,
    variants,
  };
}