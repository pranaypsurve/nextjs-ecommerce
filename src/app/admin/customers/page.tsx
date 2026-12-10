import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { AdminHelpCallout } from "@/features/admin/components/admin-help-callout";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableHost } from "@/features/admin/components/admin-table-host";
import { listAdminCustomers } from "@/features/admin/repositories/customers";
import { formatAdminMoney } from "@/lib/money/admin-display";

export default function AdminCustomersPage() {
  return (
    <AdminAsyncBoundary>
      <AdminCustomersPageContent />
    </AdminAsyncBoundary>
  );
}

async function AdminCustomersPageContent() {
  const customers = await listAdminCustomers();
  return (
    <AdminPageFrame>
      <AdminPageHeader
        title="Customers"
        description="Shopper profiles and lifetime value."
        help={
          <AdminHelpCallout title="Customers vs Users">
            <p>
              This list shows accounts with the <strong>CUSTOMER</strong> role
              only (storefront shoppers). Admins and staff are managed under{" "}
              <strong>Settings → Users</strong>, not here.
            </p>
          </AdminHelpCallout>
        }
      />
      <AdminTableHost>
        <AdminDataTable
          headers={["Name", "Email", "Orders", "Lifetime value", "Joined"]}
        >
        {customers.map((customer) => (
          <tr
            key={customer.id}
            className="transition-colors hover:bg-muted/40"
          >
            <td className="px-4 py-3 font-medium">{customer.name}</td>
            <td className="px-4 py-3 text-muted-foreground">
              {customer.email}
            </td>
            <td className="px-4 py-3">{customer.ordersCount}</td>
            <td className="px-4 py-3">
              {formatAdminMoney(customer.totalSpentCents)}
            </td>
            <td className="px-4 py-3 text-muted-foreground">
              {customer.joinedAt}
            </td>
          </tr>
        ))}
        </AdminDataTable>
      </AdminTableHost>
    </AdminPageFrame>
  );
}