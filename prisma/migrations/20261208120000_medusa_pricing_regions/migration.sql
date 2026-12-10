-- Medusa v2-aligned pricing, regions, per-product options

-- AlterTable ProductVariant
ALTER TABLE "ProductVariant" ADD COLUMN IF NOT EXISTS "manage_inventory" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "ProductVariant" ADD COLUMN IF NOT EXISTS "rank" INTEGER NOT NULL DEFAULT 0;

-- AlterTable ProductOption
ALTER TABLE "ProductOption" ADD COLUMN IF NOT EXISTS "productId" UUID;
ALTER TABLE "ProductOption" ALTER COLUMN "type" SET DEFAULT 'select';

CREATE INDEX IF NOT EXISTS "ProductOption_productId_idx" ON "ProductOption"("productId");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ProductOption_productId_fkey'
  ) THEN
    ALTER TABLE "ProductOption"
      ADD CONSTRAINT "ProductOption_productId_fkey"
      FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "ProductOption_productId_label_key"
  ON "ProductOption"("productId", "label");

CREATE UNIQUE INDEX IF NOT EXISTS "ProductOptionValue_optionId_value_key"
  ON "ProductOptionValue"("optionId", "value");

-- Region
CREATE TABLE IF NOT EXISTS "Region" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "currency_code" VARCHAR(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "Region_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Region_currency_code_idx" ON "Region"("currency_code");

CREATE TABLE IF NOT EXISTS "RegionCountry" (
    "region_id" UUID NOT NULL,
    "iso_2" VARCHAR(2) NOT NULL,
    CONSTRAINT "RegionCountry_pkey" PRIMARY KEY ("region_id","iso_2")
);
CREATE INDEX IF NOT EXISTS "RegionCountry_iso_2_idx" ON "RegionCountry"("iso_2");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'RegionCountry_region_id_fkey') THEN
    ALTER TABLE "RegionCountry"
      ADD CONSTRAINT "RegionCountry_region_id_fkey"
      FOREIGN KEY ("region_id") REFERENCES "Region"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- PriceSet / Price / PriceRule / variant link
CREATE TABLE IF NOT EXISTS "PriceSet" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "PriceSet_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Price" (
    "id" UUID NOT NULL,
    "price_set_id" UUID NOT NULL,
    "currency_code" VARCHAR(3) NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "min_quantity" INTEGER DEFAULT 1,
    "max_quantity" INTEGER,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "Price_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Price_price_set_id_idx" ON "Price"("price_set_id");
CREATE INDEX IF NOT EXISTS "Price_currency_code_idx" ON "Price"("currency_code");

CREATE TABLE IF NOT EXISTS "PriceRule" (
    "id" UUID NOT NULL,
    "price_id" UUID NOT NULL,
    "attribute" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "PriceRule_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "PriceRule_price_id_idx" ON "PriceRule"("price_id");
CREATE INDEX IF NOT EXISTS "PriceRule_attribute_value_idx" ON "PriceRule"("attribute","value");

CREATE TABLE IF NOT EXISTS "ProductVariantPriceSet" (
    "variant_id" UUID NOT NULL,
    "price_set_id" UUID NOT NULL,
    CONSTRAINT "ProductVariantPriceSet_pkey" PRIMARY KEY ("variant_id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "ProductVariantPriceSet_price_set_id_key" ON "ProductVariantPriceSet"("price_set_id");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Price_price_set_id_fkey') THEN
    ALTER TABLE "Price" ADD CONSTRAINT "Price_price_set_id_fkey"
      FOREIGN KEY ("price_set_id") REFERENCES "PriceSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'PriceRule_price_id_fkey') THEN
    ALTER TABLE "PriceRule" ADD CONSTRAINT "PriceRule_price_id_fkey"
      FOREIGN KEY ("price_id") REFERENCES "Price"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ProductVariantPriceSet_variant_id_fkey') THEN
    ALTER TABLE "ProductVariantPriceSet" ADD CONSTRAINT "ProductVariantPriceSet_variant_id_fkey"
      FOREIGN KEY ("variant_id") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ProductVariantPriceSet_price_set_id_fkey') THEN
    ALTER TABLE "ProductVariantPriceSet" ADD CONSTRAINT "ProductVariantPriceSet_price_set_id_fkey"
      FOREIGN KEY ("price_set_id") REFERENCES "PriceSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- Backfill: one PriceSet per variant from legacy VariantPrice
DO $$
DECLARE
  r RECORD;
  ps_id UUID;
BEGIN
  FOR r IN SELECT "id" FROM "ProductVariant" LOOP
    IF NOT EXISTS (SELECT 1 FROM "ProductVariantPriceSet" WHERE "variant_id" = r."id") THEN
      ps_id := gen_random_uuid();
      INSERT INTO "PriceSet" ("id", "updatedAt") VALUES (ps_id, NOW());
      INSERT INTO "ProductVariantPriceSet" ("variant_id", "price_set_id") VALUES (r."id", ps_id);

      INSERT INTO "Price" ("id", "price_set_id", "currency_code", "amount", "updatedAt")
      SELECT gen_random_uuid(), ps_id, vp."currencyCode", (vp."amountMinor"::numeric / 100.0), NOW()
      FROM "VariantPrice" vp
      WHERE vp."variantId" = r."id";
    END IF;
  END LOOP;
END $$;

-- Seed regions (stable ids for env examples — use fixed UUIDs)
INSERT INTO "Region" ("id", "name", "currency_code", "updatedAt")
VALUES
  ('a0000000-0000-4000-8000-000000000001', 'India', 'INR', NOW()),
  ('a0000000-0000-4000-8000-000000000002', 'United States', 'USD', NOW())
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "RegionCountry" ("region_id", "iso_2")
VALUES
  ('a0000000-0000-4000-8000-000000000001', 'in'),
  ('a0000000-0000-4000-8000-000000000002', 'us')
ON CONFLICT DO NOTHING;