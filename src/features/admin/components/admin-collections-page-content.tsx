import {
  createCollectionAction,
  deleteCollectionAction,
} from "@/features/admin/actions/catalog";
import { AdminCrudForm } from "@/features/admin/components/admin-crud-form";
import { Badge } from "@/components/ui/badge";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { AdminDeleteForm } from "@/features/admin/components/admin-delete-form";
import { AdminEditLink } from "@/features/admin/components/admin-edit-link";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableHost } from "@/features/admin/components/admin-table-host";
import { listAdminCollections } from "@/features/admin/repositories/catalog";

export async function AdminCollectionsPageContent() {
  const collections = await listAdminCollections();

  return (
    <AdminPageFrame>
      <AdminPageHeader
        title="Collections"
        description="Curated product groups for campaigns and lookbooks."
      />
      <AdminCrudForm
        action={createCollectionAction}
        fields={[{ name: "name", label: "Collection name" }]}
        submitLabel="Add collection"
      />
      <AdminTableHost>
        <AdminDataTable headers={["Name", "Handle", "Products", "Status", "Actions"]}>
        {collections.map((collection) => (
          <tr
            key={collection.id}
            className="transition-colors hover:bg-muted/40"
          >
            <td className="px-4 py-3 font-medium">{collection.name}</td>
            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
              {collection.handle}
            </td>
            <td className="px-4 py-3">{collection.productCount}</td>
            <td className="px-4 py-3">
              <Badge
                variant={
                  collection.status === "active" ? "success" : "secondary"
                }
              >
                {collection.status}
              </Badge>
            </td>
            <td className="px-4 py-3 text-right">
              <div className="flex flex-col items-end gap-1">
                <AdminEditLink
                  href={`/admin/collections/${collection.id}/edit`}
                />
                <AdminDeleteForm
                  action={deleteCollectionAction}
                  id={collection.id}
                />
              </div>
            </td>
          </tr>
        ))}
        </AdminDataTable>
      </AdminTableHost>
    </AdminPageFrame>
  );
}