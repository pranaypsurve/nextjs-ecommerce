import type { Metadata } from "next";
import { Suspense } from "react";

import { AccountPageFallback } from "@/features/account/components/account-page-fallback";
import { OrdersPageContent } from "@/features/account/components/orders-page-content";

export const metadata: Metadata = {
  title: "Orders",
};

export default function AccountOrdersPage() {
  return (
    <Suspense fallback={<AccountPageFallback />}>
      <OrdersPageContent />
    </Suspense>
  );
}