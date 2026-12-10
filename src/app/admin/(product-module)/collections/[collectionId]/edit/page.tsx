import { notFound } from "next/navigation";

import { updateCollectionAction } from "@/features/admin/actions/catalog";
import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminEditForm } from "@/features/admin/components/admin-edit-form";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { COLLECTION_STATUS_OPTIONS } from "@/features/admin/constants";
import { getAdminCollectionById } from "@/features/admin/repositories/catalog";
import { safeParseUuidParam } from "@/lib/validation/ids";

type PageProps = {
  params: Promise<{ collectionId: string }>;
};

export default function AdminCollectionEditPage({ params }: PageProps) {
  return (
    <AdminAsyncBoundary>
      <AdminCollectionEditPageContent params={params} />
    </AdminAsyncBoundary>
  );
}

async function AdminCollectionEditPageContent({ params }: PageProps) {
  const { collectionId: collectionIdRaw } = await params;
  const parsed = safeParseUuidParam(collectionIdRaw);
  if (!parsed.success) {
    notFound();
  }
  const collection = await getAdminCollectionById(parsed.data);
  if (!collection) {
    notFound();
  }

  return (
    <>
      <AdminPageHeader title="Edit collection" />
      <AdminEditForm
        action={updateCollectionAction}
        entityId={collection.id}
        cancelHref="/admin/collections"
        fields={[
          { name: "name", label: "Collection name", required: true },
          {
            name: "status",
            label: "Status",
            type: "select",
            required: true,
            options: [...COLLECTION_STATUS_OPTIONS],
          },
        ]}
        defaults={{
          name: collection.name,
          status: collection.status,
        }}
      />
    </>
  );
}