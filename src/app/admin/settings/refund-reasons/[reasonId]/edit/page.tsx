import { notFound } from "next/navigation";

import { updateRefundReasonAction } from "@/features/admin/actions/reasons";
import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminEditForm } from "@/features/admin/components/admin-edit-form";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { getRefundReasonById } from "@/features/admin/repositories/reasons";
import { safeParseReasonIdParam } from "@/lib/validation/ids";

type PageProps = {
  params: Promise<{ reasonId: string }>;
};

export default function EditRefundReasonPage({ params }: PageProps) {
  return (
    <AdminAsyncBoundary>
      <EditRefundReasonPageContent params={params} />
    </AdminAsyncBoundary>
  );
}

async function EditRefundReasonPageContent({ params }: PageProps) {
  const { reasonId: reasonIdRaw } = await params;
  const parsed = safeParseReasonIdParam(reasonIdRaw);
  if (!parsed.success) {
    notFound();
  }
  const reason = await getRefundReasonById(parsed.data);
  if (!reason) {
    notFound();
  }

  return (
    <>
      <AdminPageHeader title="Edit refund reason" />
      <AdminEditForm
        action={updateRefundReasonAction}
        entityId={reason.id}
        cancelHref="/admin/settings/refund-reasons"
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