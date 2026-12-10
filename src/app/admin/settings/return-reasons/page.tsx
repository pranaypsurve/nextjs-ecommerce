import {
  createReturnReasonAction,
  deleteReturnReasonAction,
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
import { listReturnReasons } from "@/features/admin/repositories/reasons";

export default function AdminReturnReasonsPage() {
  return (
    <AdminAsyncBoundary>
      <AdminReturnReasonsPageContent />
    </AdminAsyncBoundary>
  );
}

async function AdminReturnReasonsPageContent() {
  const reasons = await listReturnReasons();

  return (
    <AdminPageFrame>
      <AdminPageHeader
        title="Return reasons"
        description="Reasons when merchandise is sent back."
        help={
          <AdminHelpCallout title="Return vs refund">
            <p>
              <strong>Return reasons</strong> describe why physical goods come
              back (damaged, wrong size). <strong>Refund reasons</strong> (separate
              settings page) explain money returned to the card — use both when
              a return triggers a refund.
            </p>
          </AdminHelpCallout>
        }
      />
      <AdminCrudForm
        action={createReturnReasonAction}
        fields={[
          { name: "label", label: "Label" },
          {
            name: "value",
            label: "Value (optional key)",
            required: false,
            placeholder: "damaged_item",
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
                  href={`/admin/settings/return-reasons/${reason.id}/edit`}
                />
                <AdminDeleteForm
                  action={deleteReturnReasonAction}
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