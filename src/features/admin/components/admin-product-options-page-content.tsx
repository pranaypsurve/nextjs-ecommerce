import { createOptionAction } from "@/features/admin/actions/catalog";
import { AdminCrudForm } from "@/features/admin/components/admin-crud-form";
import { Badge } from "@/components/ui/badge";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { AdminHelpCallout } from "@/features/admin/components/admin-help-callout";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableHost } from "@/features/admin/components/admin-table-host";
import { listAdminOptions } from "@/features/admin/repositories/catalog";

export async function AdminProductOptionsPageContent() {
  const options = await listAdminOptions();

  return (
    <AdminPageFrame>
      <AdminPageHeader
        title="Product options"
        description="Shared option types (size, color) and their values."
        help={
          <AdminHelpCallout title="Product options">
            <p>
              Options group variant attributes. Adding a <strong>value</strong>{" "}
              (e.g. “M” under Size) lets products expose that choice at checkout.
              New products pick values from these options on the create form
              (Medusa-style dropdowns).
            </p>
          </AdminHelpCallout>
        }
      />
      <AdminCrudForm
        action={createOptionAction}
        fields={[
          { name: "label", label: "Option label" },
          {
            name: "type",
            label: "Type",
            placeholder: "size or color",
            hint: "Use size or color so variants and inventory line up correctly.",
          },
          { name: "value", label: "Value" },
        ]}
        submitLabel="Add option value"
      />
      <div className="space-y-6">
        {options.map((option) => (
          <section key={option.id}>
            <div className="mb-3 flex items-center gap-2">
              <h2 className="text-lg font-medium">{option.label}</h2>
              <Badge variant="outline" className="capitalize">
                {option.type}
              </Badge>
            </div>
            <AdminTableHost className="flex-none">
              <AdminDataTable
                fillAvailable={false}
                headers={["Option", "Type", "Values"]}
              >
                <tr className="hover:bg-muted/40">
                <td className="px-4 py-3 font-medium">{option.label}</td>
                <td className="px-4 py-3 capitalize">{option.type}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {option.values.map((value) => (
                      <Badge
                        key={value.id}
                        variant="secondary"
                        className="font-normal"
                      >
                        {value.value}
                      </Badge>
                    ))}
                  </div>
                </td>
              </tr>
              </AdminDataTable>
            </AdminTableHost>
          </section>
        ))}
      </div>
    </AdminPageFrame>
  );
}