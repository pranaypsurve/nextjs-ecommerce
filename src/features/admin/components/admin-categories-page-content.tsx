import { createCategoryAction, deleteCategoryAction } from "@/features/admin/actions/catalog";
import { AdminCrudForm } from "@/features/admin/components/admin-crud-form";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { AdminDeleteForm } from "@/features/admin/components/admin-delete-form";
import { AdminEditLink } from "@/features/admin/components/admin-edit-link";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableHost } from "@/features/admin/components/admin-table-host";
import { listAdminCategories } from "@/features/admin/repositories/catalog";

export async function AdminCategoriesPageContent() {
  const categories = await listAdminCategories();

  return (
    <AdminPageFrame>
      <AdminPageHeader
        title="Categories"
        description="Product taxonomy (Medusa /categories)."
      />
      <AdminCrudForm
        action={createCategoryAction}
        fields={[{ name: "name", label: "Category name" }]}
        submitLabel="Add category"
      />
      <AdminTableHost>
        <AdminDataTable headers={["Name", "Slug", "Products", "Actions"]}>
        {categories.map((category) => (
          <tr key={category.id} className="transition-colors hover:bg-muted/40">
            <td className="px-4 py-3 font-medium">{category.name}</td>
            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
              {category.slug}
            </td>
            <td className="px-4 py-3">{category.productCount}</td>
            <td className="px-4 py-3 text-right">
              <div className="flex flex-col items-end gap-1">
                <AdminEditLink
                  href={`/admin/categories/${category.id}/edit`}
                />
                <AdminDeleteForm action={deleteCategoryAction} id={category.id} />
              </div>
            </td>
          </tr>
        ))}
        </AdminDataTable>
      </AdminTableHost>
    </AdminPageFrame>
  );
}