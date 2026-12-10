import { AdminAsyncBoundary } from "@/features/admin/components/admin-async-boundary";
import { AdminCreateProductWizard } from "@/features/admin/components/admin-create-product-wizard";
import { AdminPageFrame } from "@/features/admin/components/admin-page-frame";
import {
  listAdminCategories,
  listAdminOptions,
} from "@/features/admin/repositories/catalog";
import { listRegions } from "@/lib/commerce/regions";

export default function AdminCreateProductPage() {
  return (
    <AdminAsyncBoundary>
      <AdminCreateProductPageContent />
    </AdminAsyncBoundary>
  );
}

async function AdminCreateProductPageContent() {
  const [categories, productOptions, regions] = await Promise.all([
    listAdminCategories(),
    listAdminOptions(),
    listRegions(),
  ]);

  return (
    <AdminPageFrame>
      <AdminCreateProductWizard
        categories={categories.map((c) => ({ value: c.id, label: c.name }))}
        productOptions={productOptions}
        regions={regions.map((r) => ({
          id: r.id,
          name: r.name,
          currencyCode: r.currencyCode,
        }))}
      />
    </AdminPageFrame>
  );
}