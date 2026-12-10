import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminProductOptionsPageContent } from "@/features/admin/components/admin-product-options-page-content";

export default function AdminProductOptionsPage() {
  return (
    <AdminAsyncBoundary>
      <AdminProductOptionsPageContent />
    </AdminAsyncBoundary>
  );
}