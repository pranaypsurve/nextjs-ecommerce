import {
  createRefundReasonAction,
  deleteRefundReasonAction,
} from "@/features/admin/actions/reasons";
import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminCrudForm } from "@/features/admin/components/admin-crud-form";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { AdminDeleteForm } from "@/features/admin/components/admin-delete-form";
import { AdminEditLink } from "@/features/admin/components/admin-edit-link";
import { AdminHelpCallout } from "@/features/admin/components/admin-help-callout";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableHost } from "@/features/admin/components/admin-table-host";
import { listRefundReasons } from "@/features/admin/repositories/reasons";

export default function AdminRefundReasonsPage() {
  return (
    <AdminAsyncBoundary>
      <AdminRefundReasonsPageContent />
    </AdminAsyncBoundary>
  );
}

async function AdminRefundReasonsPageContent() {
  const reasons = await listRefundReasons();

  return (
    <AdminPageFrame>
      <AdminPageHeader
        title="Refund reasons"
        description="Reasons when payment is returned to the customer."
        help={
          <AdminHelpCallout title="Refund vs return">
            <p>
              Use these when issuing a <strong>refund</strong> (money back).
              Pair with a return reason if the customer shipped items back.
              Keys are stored for reporting — avoid changing values after go-live.
            </p>
          </AdminHelpCallout>
        }
      />
      <AdminCrudForm
        action={createRefundReasonAction}
        fields={[
          { name: "label", label: "Label" },
          {
            name: "value",
            label: "Value (optional key)",
            required: false,
            placeholder: "customer_request",
            hint: "Stable machine key (snake_case). Auto-generated from the label if blank.",
          },
          {
            name: "description",
            label: "Description",
            required: false,
          },
        ]}
        submitLabel="Create reason"
      />
      <AdminTableHost>
        <AdminDataTable headers={["Label", "Value", "Description", "Updated", "Actions"]}>
        {reasons.map((reason) => (
          <tr key={reason.id} className="transition-colors hover:bg-muted/40">
            <td className="px-4 py-3 font-medium">{reason.label}</td>
            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
              {reason.value}
            </td>
            <td className="max-w-xs px-4 py-3 text-sm text-muted-foreground">
              {reason.description ?? "—"}
            </td>
            <td className="px-4 py-3 text-xs text-muted-foreground">
              {reason.updatedAt}
            </td>
            <td className="px-4 py-3 text-right">
              <div className="flex flex-col items-end gap-1">
                <AdminEditLink
                  href={`/admin/settings/refund-reasons/${reason.id}/edit`}
                />
                <AdminDeleteForm
                  action={deleteRefundReasonAction}
                  id={reason.id}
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