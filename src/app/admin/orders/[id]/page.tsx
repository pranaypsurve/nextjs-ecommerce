import { notFound } from "next/navigation";

import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminOrderDetailView } from "@/features/admin/components/admin-order-detail";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { getAdminOrderById } from "@/features/admin/repositories/orders";
import { getCsrfToken } from "@/lib/csrf";
import { safeParseUuidParam } from "@/lib/validation/ids";

type AdminOrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default function AdminOrderDetailPage({ params }: AdminOrderDetailPageProps) {
  return (
    <AdminAsyncBoundary>
      <AdminOrderDetailPageContent params={params} />
    </AdminAsyncBoundary>
  );
}

async function AdminOrderDetailPageContent({ params }: AdminOrderDetailPageProps) {
  const { id } = await params;
  const parsed = safeParseUuidParam(id);
  if (!parsed.success) {
    notFound();
  }

  const [order, csrf] = await Promise.all([
    getAdminOrderById(parsed.data),
    getCsrfToken(),
  ]);

  if (!order) {
    notFound();
  }

  return (
    <AdminPageFrame>
      <AdminOrderDetailView order={order} csrf={csrf} listHref="/admin/orders" />
    </AdminPageFrame>
  );
}