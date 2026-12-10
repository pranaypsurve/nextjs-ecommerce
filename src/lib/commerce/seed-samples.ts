import { publishProduct } from "@/lib/commerce/publish-product";

export async function seedConfigurableSampleProducts(regionIds: {
  india: string;
  us: string;
}) {
  const ring = await publishProduct({
    title: "Sample Band",
    handle: "sample-band",
    status: "published",
    description: "Two-option sample (ring size × metal finish).",
    enable_variants: true,
    options: [
      { title: "Ring size", values: ["6", "7"] },
      { title: "Metal finish", values: ["Rose", "Satin"] },
    ],
    variants: [
      {
        should_create: true,
        title: "6 / Rose",
        sku: "BAND-6-ROSE",
        options: { "Ring size": "6", "Metal finish": "Rose" },
        rank: 0,
        manage_inventory: true,
        stock: 5,
        prices: [
          { amount: 1499, currency_code: "inr", region_id: regionIds.india },
          { amount: 18, currency_code: "usd", region_id: regionIds.us },
        ],
      },
      {
        should_create: true,
        title: "6 / Satin",
        sku: "BAND-6-SATIN",
        options: { "Ring size": "6", "Metal finish": "Satin" },
        rank: 1,
        manage_inventory: true,
        stock: 3,
        prices: [
          { amount: 1399, currency_code: "inr", region_id: regionIds.india },
          { amount: 17, currency_code: "usd", region_id: regionIds.us },
        ],
      },
      {
        should_create: true,
        title: "7 / Rose",
        sku: "BAND-7-ROSE",
        options: { "Ring size": "7", "Metal finish": "Rose" },
        rank: 2,
        manage_inventory: true,
        stock: 2,
        prices: [
          { amount: 1599, currency_code: "inr", region_id: regionIds.india },
          { amount: 20, currency_code: "usd", region_id: regionIds.us },
        ],
      },
      {
        should_create: true,
        title: "7 / Satin",
        sku: "BAND-7-SATIN",
        options: { "Ring size": "7", "Metal finish": "Satin" },
        rank: 3,
        manage_inventory: true,
        stock: 4,
        prices: [
          { amount: 1499, currency_code: "inr", region_id: regionIds.india },
          { amount: 19, currency_code: "usd", region_id: regionIds.us },
        ],
      },
    ],
  });

  const wrap = await publishProduct({
    title: "Sample Wrap",
    handle: "sample-wrap",
    status: "published",
    description: "Single-option sample (length only).",
    enable_variants: true,
    options: [{ title: "Length", values: ["Short", "Long"] }],
    variants: [
      {
        should_create: true,
        title: "Short",
        sku: "WRAP-SHORT",
        options: { Length: "Short" },
        rank: 0,
        manage_inventory: true,
        stock: 8,
        prices: [
          { amount: 899, currency_code: "inr", region_id: regionIds.india },
          { amount: 12, currency_code: "usd", region_id: regionIds.us },
        ],
      },
      {
        should_create: true,
        title: "Long",
        sku: "WRAP-LONG",
        options: { Length: "Long" },
        rank: 1,
        manage_inventory: true,
        stock: 6,
        prices: [
          { amount: 999, currency_code: "inr", region_id: regionIds.india },
          { amount: 14, currency_code: "usd", region_id: regionIds.us },
        ],
      },
    ],
  });

  return { ring, wrap };
}