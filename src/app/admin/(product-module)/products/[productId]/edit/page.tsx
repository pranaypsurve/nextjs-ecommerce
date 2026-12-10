import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminHelpCallout } from "@/features/admin/components/admin-help-callout";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminProductEditForm } from "@/features/admin/components/admin-product-edit-form";
import { Button } from "@/components/ui/button";
import {
  getAdminProductForEdit,
  listAdminCategories,
} from "@/features/admin/repositories/catalog";
import { safeParseUuidParam } from "@/lib/validation/ids";

type PageProps = {
  params: Promise<{ productId: string }>;
};

export default function AdminProductEditPage({ params }: PageProps) {
  return (
    <AdminAsyncBoundary>
      <AdminProductEditPageContent params={params} />
    </AdminAsyncBoundary>
  );
}

async function AdminProductEditPageContent({ params }: PageProps) {
  const { productId: productIdRaw } = await params;
  const parsed = safeParseUuidParam(productIdRaw);
  if (!parsed.success) {
    notFound();
  }
  const productId = parsed.data;
  const [product, categories] = await Promise.all([
    getAdminProductForEdit(productId),
    listAdminCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <AdminPageFrame>
      <AdminPageHeader
        title={product.name}
        description="Edit catalog details and every SKU — stock, INR/USD prices, titles."
        actions={
          <>
            <Button asChild variant="outline" size="sm" className="gap-1">
              <Link href="/admin/products">
                <ChevronLeft className="size-4" aria-hidden />
                Products
              </Link>
            </Button>
            <Button type="submit" form="admin-product-edit-form" size="sm">
              Save product
            </Button>
          </>
        }
        help={
          <AdminHelpCallout title="Variants on edit">
            <p>
              Each row is a sellable <strong>variant</strong> (SKU). Option
              chips are read-only here; change prices and stock, then save. New
              combinations are added via Create product or the Medusa-style admin
              API.
            </p>
          </AdminHelpCallout>
        }
      />
      <AdminProductEditForm
        product={product}
        categories={categories.map((c) => ({
          value: c.id,
          label: c.name,
        }))}
      />
    </AdminPageFrame>
  );
}