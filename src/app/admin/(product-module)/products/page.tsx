import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminProductsPageContent } from "@/features/admin/components/admin-products-page-content";

export default function AdminProductsPage() {
  return (
    <AdminAsyncBoundary>
      <AdminProductsPageContent />
    </AdminAsyncBoundary>
  );
}