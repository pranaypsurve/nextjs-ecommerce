import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminCategoriesPageContent } from "@/features/admin/components/admin-categories-page-content";

export default function AdminCategoriesPage() {
  return (
    <AdminAsyncBoundary>
      <AdminCategoriesPageContent />
    </AdminAsyncBoundary>
  );
}