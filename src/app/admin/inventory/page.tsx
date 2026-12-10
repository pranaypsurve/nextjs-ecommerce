import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { AdminInventoryStockForm } from "@/features/admin/components/admin-inventory-stock-form";
import { AdminHelpCallout } from "@/features/admin/components/admin-help-callout";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableHost } from "@/features/admin/components/admin-table-host";
import { listInventoryRows } from "@/features/admin/repositories/inventory";
import { formatAdminMoney } from "@/lib/money/admin-display";

function availabilityBadge(
  available: number,
  stocked: number,
  threshold: number,
) {
  if (stocked === 0) {
    return <Badge variant="sale">Out of stock</Badge>;
  }
  if (available === 0 && stocked > 0) {
    return <Badge variant="secondary">Reserved</Badge>;
  }
  if (available <= threshold) {
    return <Badge variant="secondary">Low stock</Badge>;
  }
  return <Badge variant="success">In stock</Badge>;
}

export default function AdminInventoryPage() {
  return (
    <AdminAsyncBoundary>
      <AdminInventoryPageContent />
    </AdminAsyncBoundary>
  );
}

async function AdminInventoryPageContent() {
  const rows = await listInventoryRows();

  return (
    <AdminPageFrame>
      <AdminPageHeader
        title="Inventory"
        description="Stocked and reserved quantities per SKU (Medusa /inventory)."
        help={
          <AdminHelpCallout title="Inventory quantities">
            <p>
              <strong>In stock</strong> is what you set here.{" "}
              <strong>Reserved</strong> is tied up in open carts.{" "}
              <strong>Available</strong> = in stock minus reserved — what new
              buyers can still purchase.
            </p>
          </AdminHelpCallout>
        }
      />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button asChild size="sm" variant="secondary">
          <Link href="/admin/products">Create product</Link>
        </Button>
      </div>
      <AdminTableHost>
        <AdminDataTable
        headers={[
          "Title",
          "SKU",
          "Variant",
          "Price (INR)",
          "Reserved",
          "In stock",
          "Available",
          "Status",
          "Adjust",
        ]}
        columnHints={{
          Reserved: "Units in unpaid/open carts — not available for new orders.",
          "In stock": "Physical count you maintain in this admin.",
          Available: "In stock minus reserved; sellable right now.",
        }}
      >
        {rows.map((row) => (
          <tr
            key={row.variantId}
            className="transition-colors hover:bg-muted/40"
          >
            <td className="px-4 py-3">
              <p className="font-medium">{row.title}</p>
              {row.productStatus !== "ACTIVE" ? (
                <Badge variant="outline" className="mt-1 text-[10px]">
                  {row.productStatus}
                </Badge>
              ) : null}
            </td>
            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
              {row.sku}
            </td>
            <td className="px-4 py-3 text-sm text-muted-foreground">
              {row.variant}
            </td>
            <td className="px-4 py-3 tabular-nums whitespace-nowrap">
              {formatAdminMoney(row.priceInrMinor)}
            </td>
            <td className="px-4 py-3 tabular-nums">{row.reservedQuantity}</td>
            <td className="px-4 py-3 tabular-nums">{row.stockedQuantity}</td>
            <td className="px-4 py-3 tabular-nums">{row.availableQuantity}</td>
            <td className="px-4 py-3">
              {availabilityBadge(
                row.availableQuantity,
                row.stockedQuantity,
                row.lowStockThreshold,
              )}
            </td>
            <td className="px-4 py-3">
              <AdminInventoryStockForm
                variantId={row.variantId}
                stock={row.stockedQuantity}
                priceInrMinor={row.priceInrMinor}
              />
            </td>
          </tr>
        ))}
        </AdminDataTable>
      </AdminTableHost>
    </AdminPageFrame>
  );
}