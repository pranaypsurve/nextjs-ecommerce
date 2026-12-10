import type { ProductOptionGroup } from "@/features/products/types";

type OptionValueRow = { id: string; value: string };

type OptionRow = {
  id: string;
  label: string;
  values: OptionValueRow[];
};

type AssignmentRow = {
  rank: number;
  optionId: string;
  option: OptionRow;
};

export function buildProductOptionGroups(input: {
  ownedOptions?: OptionRow[];
  optionAssignments?: AssignmentRow[];
}): ProductOptionGroup[] {
  const rankByOptionId = new Map(
    input.optionAssignments?.map((a) => [a.optionId, a.rank]) ?? [],
  );

  if (input.ownedOptions && input.ownedOptions.length > 0) {
    const sorted = [...input.ownedOptions].sort(
      (a, b) => (rankByOptionId.get(a.id) ?? 0) - (rankByOptionId.get(b.id) ?? 0),
    );
    return sorted.map((o) => ({
      id: o.id,
      title: o.label,
      values: o.values.map((v) => ({ id: v.id, value: v.value })),
    }));
  }

  if (input.optionAssignments && input.optionAssignments.length > 0) {
    return [...input.optionAssignments]
      .sort((a, b) => a.rank - b.rank)
      .map((a) => ({
        id: a.option.id,
        title: a.option.label,
        values: a.option.values.map((v) => ({ id: v.id, value: v.value })),
      }));
  }

  return [];
}