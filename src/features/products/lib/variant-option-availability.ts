import type {
  ProductOptionGroup,
  ProductVariant,
} from "@/features/products/types";

export function variantValueForGroup(
  variant: ProductVariant,
  groupTitle: string,
): string | undefined {
  const fromOption = variant.options?.find(
    (o) => o.optionTitle === groupTitle,
  )?.value;
  if (fromOption) {
    return fromOption;
  }
  if (groupTitle === "Size") {
    return variant.size;
  }
  if (groupTitle === "Color") {
    return variant.color;
  }
  return undefined;
}

/** Unpicked option groups are wildcards; picked values must match the variant. */
export function variantMatchesSelection(
  variant: ProductVariant,
  selection: Record<string, string | undefined>,
): boolean {
  for (const [title, picked] of Object.entries(selection)) {
    if (!picked) {
      continue;
    }
    if (variantValueForGroup(variant, title) !== picked) {
      return false;
    }
  }
  return true;
}

export function isOptionValueAvailable(
  variants: ProductVariant[],
  groupTitle: string,
  value: string,
  currentSelection: Record<string, string | undefined>,
): boolean {
  const next = { ...currentSelection, [groupTitle]: value };
  return variants.some((v) => variantMatchesSelection(v, next));
}

export function selectionComplete(
  optionGroups: ProductOptionGroup[],
  selection: Record<string, string | undefined>,
): boolean {
  return optionGroups.every((g) => Boolean(selection[g.title]));
}

export function resolveVariantFromSelection(
  variants: ProductVariant[],
  optionGroups: ProductOptionGroup[],
  selection: Record<string, string | undefined>,
): ProductVariant | undefined {
  if (!selectionComplete(optionGroups, selection)) {
    return undefined;
  }
  return variants.find((v) => variantMatchesSelection(v, selection));
}

export function selectionFromVariant(
  variant: ProductVariant | undefined,
  optionGroups: ProductOptionGroup[],
): Record<string, string | undefined> {
  const map: Record<string, string | undefined> = {};
  for (const group of optionGroups) {
    map[group.title] = variant
      ? variantValueForGroup(variant, group.title)
      : undefined;
  }
  return map;
}

export function defaultSelectionForVariants(
  variants: ProductVariant[],
  optionGroups: ProductOptionGroup[],
): Record<string, string | undefined> {
  const preferred =
    variants.find((v) => v.stock > 0) ?? variants[0] ?? undefined;
  return selectionFromVariant(preferred, optionGroups);
}

/** Only option values that appear on at least one variant SKU (no disabled “catalog” extras). */
export function restrictOptionGroupsToVariants(
  groups: ProductOptionGroup[],
  variants: ProductVariant[],
): ProductOptionGroup[] {
  return groups
    .map((group) => {
      const used = new Set<string>();
      for (const variant of variants) {
        const value = variantValueForGroup(variant, group.title);
        if (value) {
          used.add(value);
        }
      }
      return {
        ...group,
        values: group.values.filter((v) => used.has(v.value)),
      };
    })
    .filter((group) => group.values.length > 1);
}

/** Legacy seed products: build groups from distinct size / color on variants only. */
export function buildLegacyOptionGroupsFromVariants(
  variants: ProductVariant[],
): ProductOptionGroup[] {
  const sizes = [
    ...new Set(
      variants
        .map((v) => v.size)
        .filter((s) => s && s !== "Default"),
    ),
  ];
  const colors = [
    ...new Set(
      variants
        .map((v) => v.color)
        .filter((c) => c && c !== "Default"),
    ),
  ];

  const groups: ProductOptionGroup[] = [];
  if (sizes.length > 1) {
    groups.push({
      id: "legacy-size",
      title: "Size",
      values: sizes.map((value, index) => ({
        id: `legacy-size-${index}`,
        value,
      })),
    });
  }
  if (colors.length > 1) {
    groups.push({
      id: "legacy-color",
      title: "Color",
      values: colors.map((value, index) => ({
        id: `legacy-color-${index}`,
        value,
      })),
    });
  }
  return groups;
}

export function resolveStorefrontOptionGroups(
  optionGroups: ProductOptionGroup[] | undefined,
  variants: ProductVariant[],
): ProductOptionGroup[] {
  if (optionGroups && optionGroups.length > 0) {
    const restricted = restrictOptionGroupsToVariants(optionGroups, variants);
    if (restricted.length > 0) {
      return restricted;
    }
  }
  return buildLegacyOptionGroupsFromVariants(variants);
}