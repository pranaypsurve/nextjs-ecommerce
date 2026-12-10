-- AlterTable
ALTER TABLE "ProductVariant" ADD COLUMN "title" TEXT NOT NULL DEFAULT 'Default';

-- CreateTable
CREATE TABLE "VariantPrice" (
    "id" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "currencyCode" VARCHAR(3) NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "compareAtMinor" INTEGER,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "VariantPrice_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Order" ADD COLUMN "currencyCode" VARCHAR(3) NOT NULL DEFAULT 'INR';

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN "variantId" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "VariantPrice_variantId_currencyCode_key" ON "VariantPrice"("variantId", "currencyCode");

-- CreateIndex
CREATE INDEX "VariantPrice_currencyCode_idx" ON "VariantPrice"("currencyCode");

-- AddForeignKey
ALTER TABLE "VariantPrice" ADD CONSTRAINT "VariantPrice_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill INR prices from product-level price for every variant
INSERT INTO "VariantPrice" ("id", "variantId", "currencyCode", "amountMinor", "compareAtMinor", "createdAt", "updatedAt")
SELECT
    gen_random_uuid(),
    pv."id",
    'INR',
    p."priceCents",
    p."compareAtCents",
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "ProductVariant" pv
INNER JOIN "Product" p ON p."id" = pv."productId"
;