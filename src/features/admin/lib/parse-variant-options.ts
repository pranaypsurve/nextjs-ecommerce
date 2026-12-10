export function parseCommaSeparated(raw: string | undefined | null): string[] {
  if (!raw?.trim()) {
    return [];
  }
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Stable signature for a variant option-value combination. */
export function comboSignature(optionValueIds: string[]): string {
  return [...optionValueIds].sort().join("|");
}

export type OptionValueSelection = {
  id: string;
  value: string;
  optionId: string;
  optionLabel: string;
};

export type OptionDimension = {
  optionId: string;
  label: string;
  values: OptionValueSelection[];
  rank: number;
};

export type VariantDraft = {
  sku: string;
  title: string;
  size: string;
  color: string;
  colorHex: string;
  stock: number;
  optionValueIds: string[];
  rank: number;
  optionsMap: Record<string, string>;
};

/** Cart/order legacy columns — not business rules. */
export function legacyCartFieldsFromValues(values: string[]): {
  size: string;
  color: string;
  colorHex: string;
} {
  return {
    size: values[0] ?? "Default",
    color: values[1] ?? values[0] ?? "Default",
    colorHex: "#888888",
  };
}

export function groupOptionValueSelections(
  selections: OptionValueSelection[],
  orderByOptionId?: string[],
): OptionDimension[] {
  const byOption = new Map<string, OptionDimension>();

  for (const row of selections) {
    const existing = byOption.get(row.optionId);
    if (existing) {
      if (!existing.values.some((v) => v.id === row.id)) {
        existing.values.push(row);
      }
    } else {
      byOption.set(row.optionId, {
        optionId: row.optionId,
        label: row.optionLabel,
        values: [row],
        rank: 0,
      });
    }
  }

  const dimensions = Array.from(byOption.values());
  if (orderByOptionId?.length) {
    const rankOf = new Map(orderByOptionId.map((id, i) => [id, i]));
    dimensions.sort(
      (a, b) => (rankOf.get(a.optionId) ?? 99) - (rankOf.get(b.optionId) ?? 99),
    );
    dimensions.forEach((d, i) => {
      d.rank = i;
    });
  }
  return dimensions;
}

/** Cartesian combinations from selected option values (any option labels). */
export function buildVariantDraftsFromOptionValues(input: {
  slug: string;
  stock: number;
  dimensions: OptionDimension[];
}): VariantDraft[] {
  const stock = Math.max(0, input.stock);
  const dims = input.dimensions.filter((d) => d.values.length > 0);
  if (dims.length === 0) {
    return [];
  }

  type Combo = OptionValueSelection[];
  let combos: Combo[] = [[]];

  for (const dimension of dims) {
    const next: Combo[] = [];
    for (const combo of combos) {
      for (const value of dimension.values) {
        next.push([...combo, value]);
      }
    }
    combos = next;
  }

  return combos.map((combo, index) => {
    const valueStrings = combo.map((v) => v.value);
    const legacy = legacyCartFieldsFromValues(valueStrings);
    const title = valueStrings.join(" / ");
    const optionsMap: Record<string, string> = {};
    for (const pick of combo) {
      optionsMap[pick.optionLabel] = pick.value;
    }
    const skuParts = [input.slug, ...combo.map((v) => slugPart(v.value))];

    return {
      sku: skuParts.join("-"),
      title,
      ...legacy,
      stock,
      optionValueIds: combo.map((v) => v.id),
      rank: index,
      optionsMap,
    };
  });
}

/** Single-SKU product with one synthetic option value. */
export function buildDefaultVariantDraft(input: {
  slug: string;
  stock: number;
  optionLabel?: string;
  optionValue?: string;
}): VariantDraft {
  const label = input.optionLabel ?? "Style";
  const value = input.optionValue ?? "Default";
  return {
    sku: `${input.slug}-default`,
    title: value,
    ...legacyCartFieldsFromValues([value]),
    stock: Math.max(0, input.stock),
    optionValueIds: [],
    rank: 0,
    optionsMap: { [label]: value },
  };
}

function slugPart(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}