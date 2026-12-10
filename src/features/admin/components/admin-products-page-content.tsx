import Link from "next/link";
import { Package, Plus } from "lucide-react";

import { deleteProductAction } from "@/features/admin/actions/catalog";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { AdminDeleteForm } from "@/features/admin/components/admin-delete-form";
import { AdminEditLink } from "@/features/admin/components/admin-edit-link";
import { AdminHelpCallout } from "@/features/admin/components/admin-help-callout";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminTableHost } from "@/features/admin/components/admin-table-host";
import { listAdminProducts } from "@/features/admin/repositories/catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatAdminMoney } from "@/lib/money/admin-display";

function badgeLabel(badge: string | null) {
  if (badge === "NEW") return "New";
  if (badge === "SALE") return "Sale";
  return "—";
}

export async function AdminProductsPageContent() {
  const products = await listAdminProducts();
  const activeCount = products.filter((p) => p.status === "ACTIVE").length;
  const draftCount = products.filter((p) => p.status === "DRAFT").length;
  const skuTotal = products.reduce((sum, p) => sum + p.variantCount, 0);

  return (
    <AdminPageFrame>
      <AdminPageHeader
        title="Products"
        description="Catalog items, variant matrix, and storefront pricing."
        actions={
          <Button asChild className="gap-2">
            <Link href="/admin/products/create">
              <Plus className="size-4" aria-hidden />
              Create product
            </Link>
          </Button>
        }
        help={
          <AdminHelpCallout title="Storefront variants">
            <p>
              Shoppers only see option values for SKUs you published. Unchecked
              matrix rows are not sold. Stock and per-SKU edits:{" "}
              <strong>Inventory</strong> or product edit.
            </p>
          </AdminHelpCallout>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">Active</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {activeCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">Draft</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {draftCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Package className="size-3.5" aria-hidden />
            Total SKUs
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{skuTotal}</p>
        </div>
      </div>

      <AdminTableHost>
        <AdminDataTable
          headers={[
          "Product",
          "Badge",
          "Status",
          "Category",
          "From price",
          "SKUs",
          "Updated",
          "Actions",
        ]}
        columnHints={{
          Badge: "Storefront label (New/Sale).",
          Status: "ACTIVE is visible to shoppers.",
          SKUs: "Published variant count on this product.",
        }}
      >
        {products.map((product) => (
          <tr key={product.id} className="transition-colors hover:bg-muted/40">
            <td className="px-4 py-3">
              <Link
                href={`/admin/products/${product.id}/edit`}
                className="font-medium hover:text-accent"
              >
                {product.name}
              </Link>
              <p className="font-mono text-xs text-muted-foreground">
                {product.slug}
              </p>
            </td>
            <td className="px-4 py-3">
              {product.badge ? (
                <Badge variant="secondary">{badgeLabel(product.badge)}</Badge>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </td>
            <td className="px-4 py-3">
              <Badge
                variant={
                  product.status === "ACTIVE" ? "success" : "secondary"
                }
              >
                {product.status}
              </Badge>
            </td>
            <td className="px-4 py-3">{product.category}</td>
            <td className="px-4 py-3 tabular-nums">
              {formatAdminMoney(product.priceCents)}
            </td>
            <td className="px-4 py-3 tabular-nums">{product.variantCount}</td>
            <td className="px-4 py-3 text-xs text-muted-foreground">
              {product.updatedAt}
            </td>
            <td className="px-4 py-3 text-right">
              <div className="flex flex-col items-end gap-1">
                <AdminEditLink href={`/admin/products/${product.id}/edit`} />
                <AdminDeleteForm action={deleteProductAction} id={product.id} />
              </div>
            </td>
          </tr>
        ))}
        </AdminDataTable>
      </AdminTableHost>
    </AdminPageFrame>
  );
}