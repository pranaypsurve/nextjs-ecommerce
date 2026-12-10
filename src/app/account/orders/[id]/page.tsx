import type { Metadata } from "next";
import { Suspense } from "react";

import { OrderDetailContent } from "@/features/account/components/order-detail-content";
import { OrderDetailFallback } from "@/features/account/components/order-detail-fallback";

export const metadata: Metadata = {
  title: "Order details",
};

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<OrderDetailFallback />}>
      <OrderDetailContent orderId={id} />
    </Suspense>
  );
}