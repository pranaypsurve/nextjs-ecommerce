import assert from "node:assert/strict";

import {
  buildMatrixFromDimensions,
  comboSignature,
  mergeMatrixRows,
} from "../src/features/admin/lib/product-options-matrix";
import {
  buildVariantDraftsFromOptionValues,
  groupOptionValueSelections,
} from "../src/features/admin/lib/parse-variant-options";
import {
  isOptionValueAvailable,
  resolveVariantFromSelection,
  restrictOptionGroupsToVariants,
} from "../src/features/products/lib/variant-option-availability";
import type { ProductVariant } from "../src/features/products/types";

function testCartesian() {
  const dimensions = groupOptionValueSelections(
    [
      {
        id: "a1",
        value: "6",
        optionId: "opt-a",
        optionLabel: "Ring size",
      },
      {
        id: "a2",
        value: "7",
        optionId: "opt-a",
        optionLabel: "Ring size",
      },
      {
        id: "b1",
        value: "Rose",
        optionId: "opt-b",
        optionLabel: "Metal finish",
      },
      {
        id: "b2",
        value: "Satin",
        optionId: "opt-b",
        optionLabel: "Metal finish",
      },
    ],
    ["opt-a", "opt-b"],
  );
  const drafts = buildVariantDraftsFromOptionValues({
    slug: "sample",
    stock: 1,
    dimensions,
  });
  assert.equal(drafts.length, 4);
  assert.equal(drafts[0]?.title.includes("/"), true);
}

function testComboSignatureMerge() {
  const sig = comboSignature(["b-id", "a-id"]);
  assert.equal(sig, "a-id|b-id");

  const first = buildMatrixFromDimensions({
    slug: "x",
    stock: 2,
    dimensions: [
      {
        optionId: "o1",
        label: "A",
        rank: 0,
        values: [
          {
            id: "v1",
            value: "One",
            optionId: "o1",
            optionLabel: "A",
          },
        ],
      },
    ],
    defaultPriceMajor: 10,
    regions: [{ id: "r1", currencyCode: "USD" }],
  });
  first[0]!.sku = "CUSTOM";
  first[0]!.stock = 99;

  const second = buildMatrixFromDimensions({
    slug: "x",
    stock: 2,
    dimensions: [
      {
        optionId: "o1",
        label: "A",
        rank: 0,
        values: [
          {
            id: "v1",
            value: "One",
            optionId: "o1",
            optionLabel: "A",
          },
        ],
      },
    ],
    defaultPriceMajor: 10,
    regions: [{ id: "r1", currencyCode: "USD" }],
  });
  const merged = mergeMatrixRows(first, second);
  assert.equal(merged[0]!.sku, "CUSTOM");
  assert.equal(merged[0]!.stock, 99);
}

function testMedusaPartialOptionAvailability() {
  const variants: ProductVariant[] = [
    {
      id: "v1",
      title: "6 / Rose",
      size: "6",
      color: "Rose",
      colorHex: "#888",
      stock: 1,
      priceCents: 100,
      options: [
        { optionTitle: "Size", value: "6" },
        { optionTitle: "Color", value: "Rose" },
      ],
    },
    {
      id: "v2",
      title: "7 / Rose",
      size: "7",
      color: "Rose",
      colorHex: "#888",
      stock: 1,
      priceCents: 100,
      options: [
        { optionTitle: "Size", value: "7" },
        { optionTitle: "Color", value: "Rose" },
      ],
    },
  ];
  const groups = [
    {
      id: "o1",
      title: "Size",
      values: [
        { id: "1", value: "6" },
        { id: "2", value: "7" },
        { id: "3", value: "8" },
      ],
    },
    {
      id: "o2",
      title: "Color",
      values: [
        { id: "4", value: "Rose" },
        { id: "5", value: "Gold" },
      ],
    },
  ];

  assert.equal(isOptionValueAvailable(variants, "Size", "6", {}), true);
  assert.equal(isOptionValueAvailable(variants, "Size", "8", {}), false);
  const restricted = restrictOptionGroupsToVariants(groups, variants);
  assert.equal(restricted.find((g) => g.title === "Size")?.values.length, 2);
  assert.equal(restricted.some((g) => g.title === "Color"), false);
  assert.equal(
    isOptionValueAvailable(variants, "Color", "Gold", { Size: "6" }),
    false,
  );
  assert.equal(
    isOptionValueAvailable(variants, "Color", "Rose", { Size: "8" }),
    false,
  );

  const match = resolveVariantFromSelection(variants, groups, {
    Size: "7",
    Color: "Rose",
  });
  assert.equal(match?.id, "v2");
}

testCartesian();
testComboSignatureMerge();
testMedusaPartialOptionAvailability();
console.log("product options tests passed");