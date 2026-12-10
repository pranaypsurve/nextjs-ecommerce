import { notFound } from "next/navigation";

import { updateCategoryAction } from "@/features/admin/actions/catalog";
import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminEditForm } from "@/features/admin/components/admin-edit-form";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { getAdminCategoryById } from "@/features/admin/repositories/catalog";
import { safeParseUuidParam } from "@/lib/validation/ids";

type PageProps = {
  params: Promise<{ categoryId: string }>;
};

export default function AdminCategoryEditPage({ params }: PageProps) {
  return (
    <AdminAsyncBoundary>
      <AdminCategoryEditPageContent params={params} />
    </AdminAsyncBoundary>
  );
}

async function AdminCategoryEditPageContent({ params }: PageProps) {
  const { categoryId: categoryIdRaw } = await params;
  const parsed = safeParseUuidParam(categoryIdRaw);
  if (!parsed.success) {
    notFound();
  }
  const category = await getAdminCategoryById(parsed.data);
  if (!category) {
    notFound();
  }

  return (
    <>
      <AdminPageHeader title="Edit category" />
      <AdminEditForm
        action={updateCategoryAction}
        entityId={category.id}
        cancelHref="/admin/categories"
        fields={[{ name: "name", label: "Category name", required: true }]}
        defaults={{ name: category.name }}
      />
    </>
  );
}