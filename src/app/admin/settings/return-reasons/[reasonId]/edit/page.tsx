import { notFound } from "next/navigation";

import { updateReturnReasonAction } from "@/features/admin/actions/reasons";
import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminEditForm } from "@/features/admin/components/admin-edit-form";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { getReturnReasonById } from "@/features/admin/repositories/reasons";
import { safeParseReasonIdParam } from "@/lib/validation/ids";

type PageProps = {
  params: Promise<{ reasonId: string }>;
};

export default function EditReturnReasonPage({ params }: PageProps) {
  return (
    <AdminAsyncBoundary>
      <EditReturnReasonPageContent params={params} />
    </AdminAsyncBoundary>
  );
}

async function EditReturnReasonPageContent({ params }: PageProps) {
  const { reasonId: reasonIdRaw } = await params;
  const parsed = safeParseReasonIdParam(reasonIdRaw);
  if (!parsed.success) {
    notFound();
  }
  const reason = await getReturnReasonById(parsed.data);
  if (!reason) {
    notFound();
  }

  return (
    <>
      <AdminPageHeader title="Edit return reason" />
      <AdminEditForm
        action={updateReturnReasonAction}
        entityId={reason.id}
        cancelHref="/admin/settings/return-reasons"
        fields={[
          { name: "label", label: "Label", required: true },
          { name: "value", label: "Value (key)", required: true },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            required: false,
          },
        ]}
        defaults={{
          label: reason.label,
          value: reason.value,
          description: reason.description ?? "",
        }}
      />
    </>
  );
}