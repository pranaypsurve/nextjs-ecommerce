-- CreateEnum
CREATE TYPE "OrderPaymentMethod" AS ENUM ('COD', 'ONLINE_DEMO');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "paymentMethod" "OrderPaymentMethod" NOT NULL DEFAULT 'ONLINE_DEMO',
ADD COLUMN     "subtotalCents" INTEGER,
ADD COLUMN     "shippingCents" INTEGER NOT NULL DEFAULT 0;