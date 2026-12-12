-- Role: support staff
ALTER TYPE "Role" ADD VALUE 'SUPPORT';

-- Replace OrderStatus enum (map legacy PAID → CONFIRMED, FULFILLED → DELIVERED)
CREATE TYPE "OrderStatus_new" AS ENUM (
  'PENDING',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'RETURN_REQUESTED',
  'REFUNDED',
  'CANCELLED'
);

ALTER TABLE "Order" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Order"
  ALTER COLUMN "status" TYPE "OrderStatus_new"
  USING (
    CASE "status"::text
      WHEN 'PAID' THEN 'CONFIRMED'::"OrderStatus_new"
      WHEN 'FULFILLED' THEN 'DELIVERED'::"OrderStatus_new"
      ELSE "status"::text::"OrderStatus_new"
    END
  );

DROP TYPE "OrderStatus";
ALTER TYPE "OrderStatus_new" RENAME TO "OrderStatus";
ALTER TABLE "Order" ALTER COLUMN "status" SET DEFAULT 'PENDING';

CREATE TYPE "OrderPaymentStatus" AS ENUM (
  'PENDING',
  'CAPTURED',
  'PARTIALLY_REFUNDED',
  'REFUNDED',
  'FAILED'
);

CREATE TYPE "FulfillmentStatus" AS ENUM (
  'UNFULFILLED',
  'PARTIALLY_FULFILLED',
  'FULFILLED'
);

CREATE TYPE "OrderAuditAction" AS ENUM (
  'STATUS_CHANGED',
  'SHIPPING_UPDATED',
  'REFUND_ISSUED',
  'INVOICE_DOWNLOADED'
);

ALTER TABLE "Order" ADD COLUMN "paymentStatus" "OrderPaymentStatus" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "Order" ADD COLUMN "fulfillmentStatus" "FulfillmentStatus" NOT NULL DEFAULT 'UNFULFILLED';
ALTER TABLE "Order" ADD COLUMN "courierName" TEXT;
ALTER TABLE "Order" ADD COLUMN "trackingNumber" TEXT;
ALTER TABLE "Order" ADD COLUMN "trackingUrl" TEXT;
ALTER TABLE "Order" ADD COLUMN "gatewayPaymentId" TEXT;
ALTER TABLE "Order" ADD COLUMN "invoiceNumber" TEXT;
ALTER TABLE "Order" ADD COLUMN "shippedAt" TIMESTAMPTZ(3);
ALTER TABLE "Order" ADD COLUMN "deliveredAt" TIMESTAMPTZ(3);

-- Backfill payment / fulfillment from legacy status + payment method
UPDATE "Order"
SET
  "paymentStatus" = CASE
    WHEN "status" = 'CANCELLED' AND "paymentMethod" = 'ONLINE_DEMO' THEN 'FAILED'::"OrderPaymentStatus"
    WHEN "status" = 'CANCELLED' THEN 'PENDING'::"OrderPaymentStatus"
    WHEN "paymentMethod" = 'ONLINE_DEMO' AND "status" IN ('CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'RETURN_REQUESTED', 'REFUNDED')
      THEN 'CAPTURED'::"OrderPaymentStatus"
  ELSE "paymentStatus"
  END,
  "fulfillmentStatus" = CASE
    WHEN "status" IN ('SHIPPED', 'DELIVERED') THEN 'FULFILLED'::"FulfillmentStatus"
    ELSE "fulfillmentStatus"
  END,
  "deliveredAt" = CASE
    WHEN "status" = 'DELIVERED' THEN COALESCE("deliveredAt", "updatedAt")
    ELSE "deliveredAt"
  END;

CREATE INDEX "Order_paymentStatus_idx" ON "Order"("paymentStatus");

CREATE TABLE "Refund" (
  "id" UUID NOT NULL,
  "orderId" UUID NOT NULL,
  "amountCents" INTEGER NOT NULL,
  "reason" TEXT NOT NULL,
  "gatewayRefundId" TEXT,
  "creditNoteNumber" TEXT,
  "createdById" UUID,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Refund_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Refund_orderId_idx" ON "Refund"("orderId");
CREATE INDEX "Refund_creditNoteNumber_idx" ON "Refund"("creditNoteNumber");
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "OrderAuditLog" (
  "id" UUID NOT NULL,
  "orderId" UUID NOT NULL,
  "action" "OrderAuditAction" NOT NULL,
  "actorId" UUID,
  "actorName" TEXT NOT NULL,
  "actorRole" "Role" NOT NULL,
  "ipAddress" TEXT,
  "previousValue" JSONB,
  "newValue" JSONB,
  "reason" TEXT,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "OrderAuditLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "OrderAuditLog_orderId_createdAt_idx" ON "OrderAuditLog"("orderId", "createdAt" DESC);
ALTER TABLE "OrderAuditLog" ADD CONSTRAINT "OrderAuditLog_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;