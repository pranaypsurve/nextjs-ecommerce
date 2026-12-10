import { z } from "zod";

export const medusaVariantPriceSchema = z.object({
  amount: z.number().nonnegative(),
  currency_code: z.string().min(3).max(3),
  region_id: z.string().uuid().optional(),
  min_quantity: z.number().int().positive().optional(),
  max_quantity: z.number().int().positive().optional(),
});

export const publishOptionExistingSchema = z
  .object({
    id: z.uuid(),
    value_ids: z.array(z.uuid()).default([]),
    values: z.array(z.string().min(1)).default([]),
  })
  .refine((o) => o.value_ids.length + o.values.length > 0, {
    message: "At least one value required per option",
  });

export const publishOptionNewSchema = z.object({
  title: z.string().min(1),
  values: z.array(z.string().min(1)).min(1),
});

export const publishOptionSchema = z.union([
  publishOptionExistingSchema,
  publishOptionNewSchema,
]);

export const publishVariantSchema = z.object({
  should_create: z.boolean().optional().default(true),
  title: z.string().min(1),
  options: z.record(z.string(), z.string()),
  sku: z.string().min(1),
  rank: z.number().int().optional().default(0),
  manage_inventory: z.boolean().optional().default(true),
  stock: z.number().int().nonnegative().optional().default(0),
  prices: z.array(medusaVariantPriceSchema).min(1),
  weight: z.number().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
  length: z.number().nullable().optional(),
  hs_code: z.string().nullable().optional(),
  origin_country: z.string().nullable().optional(),
});

export const publishProductSchema = z.object({
  title: z.string().min(1),
  handle: z.string().min(1),
  description: z.string().optional().default(""),
  status: z.enum(["published", "draft", "archived"]).optional().default("published"),
  enable_variants: z.boolean(),
  options: z.array(publishOptionSchema),
  variants: z.array(publishVariantSchema).min(1),
});

export type PublishProductInput = z.infer<typeof publishProductSchema>;

export const medusaProductOptionSchema = z.object({
  title: z.string().min(1),
  values: z.array(z.string().min(1)).min(1),
});

export const medusaVariantInputSchema = publishVariantSchema;

export const medusaCreateProductSchema = z.object({
  title: z.string().min(1),
  handle: z.string().min(1),
  description: z.string().optional().default(""),
  status: z.enum(["published", "draft", "archived"]).optional().default("published"),
  options: z.array(medusaProductOptionSchema).min(1),
  variants: z.array(
    z.object({
      title: z.string().min(1),
      sku: z.string().min(1),
      options: z.record(z.string(), z.string()),
      manage_inventory: z.boolean().optional().default(true),
      rank: z.number().int().optional().default(0),
      prices: z.array(medusaVariantPriceSchema).min(1),
    }),
  ).min(1),
});

export type MedusaCreateProductInput = z.infer<typeof medusaCreateProductSchema>;

export type CalculatedPrice = {
  calculated_amount: number;
  currency_code: string;
  amount_minor: number;
  price_set_id: string;
  price_id: string | null;
};