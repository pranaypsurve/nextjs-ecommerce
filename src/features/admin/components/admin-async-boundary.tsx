import { Suspense, type ReactNode } from "react";

import { AdminPageFallback } from "@/features/admin/components/admin-page-fallback";

export function AdminAsyncBoundary({ children }: { children: ReactNode }) {
  return <Suspense fallback={<AdminPageFallback />}>{children}</Suspense>;
}