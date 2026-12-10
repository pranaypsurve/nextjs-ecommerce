import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminCollectionsPageContent } from "@/features/admin/components/admin-collections-page-content";

export default function AdminCollectionsPage() {
  return (
    <AdminAsyncBoundary>
      <AdminCollectionsPageContent />
    </AdminAsyncBoundary>
  );
}