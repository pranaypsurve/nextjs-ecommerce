import { createAdminUserAction } from "@/features/admin/actions/users";
import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminCrudForm } from "@/features/admin/components/admin-crud-form";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { AdminHelpCallout } from "@/features/admin/components/admin-help-callout";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableHost } from "@/features/admin/components/admin-table-host";
import { listAdminUsers } from "@/features/admin/repositories/users";
import { Badge } from "@/components/ui/badge";

export default function AdminSettingsUsersPage() {
  return (
    <AdminAsyncBoundary>
      <AdminSettingsUsersPageContent />
    </AdminAsyncBoundary>
  );
}

async function AdminSettingsUsersPageContent() {
  const users = await listAdminUsers();

  return (
    <AdminPageFrame>
      <AdminPageHeader
        title="Users"
        description="All login accounts — admins and customers."
        help={
          <AdminHelpCallout title="Users and roles">
            <p>
              <strong>ADMIN</strong> can access this panel.{" "}
              <strong>CUSTOMER</strong> can shop and check out. The same email
              cannot sign in as both at once; use Customers for shopper metrics
              and LTV.
            </p>
          </AdminHelpCallout>
        }
      />
      <AdminCrudForm
        action={createAdminUserAction}
        fields={[
          { name: "email", label: "Email" },
          { name: "name", label: "Name", required: false },
          { name: "password", label: "Password (min 8 chars)", type: "password" },
          {
            name: "role",
            label: "Role",
            type: "select",
            required: true,
            hint: "Admin unlocks /admin. Customer is a storefront shopper only.",
            options: [
              { value: "ADMIN", label: "Admin" },
              { value: "CUSTOMER", label: "Customer" },
            ],
          },
        ]}
        submitLabel="Create user"
      />
      <AdminTableHost>
        <AdminDataTable
          headers={["Email", "Name", "Role", "Created", "Updated"]}
        >
        {users.map((user) => (
          <tr key={user.id} className="transition-colors hover:bg-muted/40">
            <td className="px-4 py-3 font-medium">{user.email}</td>
            <td className="px-4 py-3 text-muted-foreground">
              {user.name ?? "—"}
            </td>
            <td className="px-4 py-3">
              <Badge variant={user.role === "ADMIN" ? "outline" : "secondary"}>
                {user.role}
              </Badge>
            </td>
            <td className="px-4 py-3 text-xs text-muted-foreground">
              {user.createdAt}
            </td>
            <td className="px-4 py-3 text-xs text-muted-foreground">
              {user.updatedAt}
            </td>
          </tr>
        ))}
        </AdminDataTable>
      </AdminTableHost>
    </AdminPageFrame>
  );
}