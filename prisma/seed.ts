import {
  OrderStatus,
  ProductBadge,
  PublishStatus,
  PrismaClient,
  Role,
} from "@prisma/client";
import bcrypt from "bcryptjs";

import { MOCK_PRODUCTS } from "../src/features/products/data/mock-products";
import {
  REGION_IDS,
} from "../src/lib/commerce/regions";
import { seedConfigurableSampleProducts } from "../src/lib/commerce/seed-samples";
import {
  syncProductCatalogPrice,
  upsertVariantPrice,
} from "../src/lib/money/variant-prices";
import {
  MOCK_COLLECTIONS,
  MOCK_CUSTOMERS,
  MOCK_OPTIONS,
  MOCK_ORDERS,
} from "../src/features/admin/data/mock-admin";
import { splitFullName } from "../src/lib/auth/user-display";

const prisma = new PrismaClient();

function toDbBadge(
  badge: "New" | "Sale" | undefined,
): ProductBadge | null {
  if (badge === "New") {
    return ProductBadge.NEW;
  }
  if (badge === "Sale") {
    return ProductBadge.SALE;
  }
  return null;
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/\s+/g, "-");
}

async function seedUsers() {
  const adminPassword = await bcrypt.hash("Admin123!", 12);
  const adminName = splitFullName("Meridian Admin");
  await prisma.user.upsert({
    where: { email: "admin@meridian.local" },
    update: {
      firstName: adminName.firstName,
      lastName: adminName.lastName,
      role: Role.ADMIN,
      passwordHash: adminPassword,
      deletedAt: null,
    },
    create: {
      email: "admin@meridian.local",
      firstName: adminName.firstName,
      lastName: adminName.lastName,
      role: Role.ADMIN,
      passwordHash: adminPassword,
    },
  });

  for (const customer of MOCK_CUSTOMERS) {
    const passwordHash = await bcrypt.hash("Customer123!", 12);
    const { firstName, lastName } = splitFullName(customer.name);
    await prisma.user.upsert({
      where: { email: customer.email },
      update: {
        firstName,
        lastName,
        role: Role.CUSTOMER,
        passwordHash,
        deletedAt: null,
      },
      create: {
        email: customer.email,
        firstName,
        lastName,
        role: Role.CUSTOMER,
        passwordHash,
      },
    });
  }
}

async function seedCatalog() {
  const categoryNames = Array.from(
    new Set(MOCK_PRODUCTS.map((product) => product.category)),
  );

  const categoryByName = new Map<string, string>();

  for (const name of categoryNames) {
    const category = await prisma.category.upsert({
      where: { slug: slugify(name) },
      update: { name, deletedAt: null },
      create: { name, slug: slugify(name) },
    });
    categoryByName.set(name, category.id);
  }

  for (const product of MOCK_PRODUCTS) {
    const categoryId = categoryByName.get(product.category);
    const record = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        compareAtCents: product.compareAtCents ?? null,
        badge: toDbBadge(product.badge),
        status: PublishStatus.ACTIVE,
        categoryId: categoryId ?? null,
        deletedAt: null,
      },
      create: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        compareAtCents: product.compareAtCents ?? null,
        badge: toDbBadge(product.badge),
        status: PublishStatus.ACTIVE,
        categoryId: categoryId ?? null,
      },
    });

    await prisma.productImage.deleteMany({ where: { productId: record.id } });
    const localImages = product.images.filter((url) => url.trim().startsWith("/"));
    if (localImages.length > 0) {
      await prisma.productImage.createMany({
        data: localImages.map((url, index) => ({
          productId: record.id,
          url,
          sortOrder: index,
        })),
      });
    }

    for (const variant of product.variants) {
      const sku = `${record.id}-${variant.id}`;
      const saved = await prisma.productVariant.upsert({
        where: { sku },
        update: {
          title: variant.title ?? "Default",
          size: variant.size,
          color: variant.color,
          colorHex: variant.colorHex,
          stock: variant.stock,
        },
        create: {
          productId: record.id,
          sku,
          title: variant.title ?? "Default",
          size: variant.size,
          color: variant.color,
          colorHex: variant.colorHex,
          stock: variant.stock,
        },
      });
      await upsertVariantPrice(
        prisma,
        saved.id,
        "INR",
        variant.priceCents,
        product.compareAtCents ?? null,
      );
    }
    await syncProductCatalogPrice(record.id);
  }
}

async function seedCollectionsAndOptions() {
  for (const collection of MOCK_COLLECTIONS) {
    await prisma.collection.upsert({
      where: { handle: collection.handle },
      update: {
        name: collection.name,
        status:
          collection.status === "active"
            ? PublishStatus.ACTIVE
            : PublishStatus.DRAFT,
        deletedAt: null,
      },
      create: {
        name: collection.name,
        handle: collection.handle,
        status:
          collection.status === "active"
            ? PublishStatus.ACTIVE
            : PublishStatus.DRAFT,
      },
    });
  }

  await prisma.productOptionValue.deleteMany();
  await prisma.productOption.deleteMany();

  for (const option of MOCK_OPTIONS) {
    const row = await prisma.productOption.create({
      data: { label: option.label, type: option.type },
    });
    await prisma.productOptionValue.createMany({
      data: option.values.map((value) => ({
        optionId: row.id,
        value,
      })),
    });
  }
}

async function seedOrders() {
  for (const order of MOCK_ORDERS) {
    const user = await prisma.user.findFirst({
      where: { email: order.email },
      select: { id: true },
    });

    await prisma.order.upsert({
      where: { orderNumber: order.orderNumber },
      update: {
        status: order.status.toUpperCase() as OrderStatus,
        totalCents: order.totalCents,
        email: order.email,
        itemCount: order.itemCount,
        placedAt: new Date(order.placedAt),
        userId: user?.id ?? null,
      },
      create: {
        orderNumber: order.orderNumber,
        status: order.status.toUpperCase() as OrderStatus,
        totalCents: order.totalCents,
        email: order.email,
        itemCount: order.itemCount,
        placedAt: new Date(order.placedAt),
        userId: user?.id ?? null,
      },
    });
  }
}

const DEFAULT_RETURN_REASONS = [
  {
    value: "damaged",
    label: "Damaged",
    description: "Product arrived damaged or defective.",
  },
  {
    value: "wrong_item",
    label: "Wrong item",
    description: "Received a different product than ordered.",
  },
  {
    value: "changed_mind",
    label: "Changed mind",
    description: "Customer no longer wants the product.",
  },
] as const;

const DEFAULT_REFUND_REASONS = [
  {
    value: "customer_request",
    label: "Customer request",
    description: "Refund initiated at customer request.",
  },
  {
    value: "duplicate_charge",
    label: "Duplicate charge",
    description: "Customer was charged more than once.",
  },
  {
    value: "order_cancelled",
    label: "Order cancelled",
    description: "Order was cancelled before fulfillment.",
  },
] as const;

async function seedReasons() {
  for (const reason of DEFAULT_RETURN_REASONS) {
    await prisma.returnReason.upsert({
      where: { value: reason.value },
      update: {
        label: reason.label,
        description: reason.description,
        deletedAt: null,
      },
      create: reason,
    });
  }
  for (const reason of DEFAULT_REFUND_REASONS) {
    await prisma.refundReason.upsert({
      where: { value: reason.value },
      update: {
        label: reason.label,
        description: reason.description,
        deletedAt: null,
      },
      create: reason,
    });
  }
}

async function seedRegions() {
  await prisma.region.upsert({
    where: { id: REGION_IDS.india },
    update: { name: "India", currencyCode: "INR" },
    create: { id: REGION_IDS.india, name: "India", currencyCode: "INR" },
  });
  await prisma.region.upsert({
    where: { id: REGION_IDS.us },
    update: { name: "United States", currencyCode: "USD" },
    create: { id: REGION_IDS.us, name: "United States", currencyCode: "USD" },
  });
  await prisma.regionCountry.upsert({
    where: {
      regionId_iso2: { regionId: REGION_IDS.india, iso2: "in" },
    },
    update: {},
    create: { regionId: REGION_IDS.india, iso2: "in" },
  });
  await prisma.regionCountry.upsert({
    where: {
      regionId_iso2: { regionId: REGION_IDS.us, iso2: "us" },
    },
    update: {},
    create: { regionId: REGION_IDS.us, iso2: "us" },
  });
}

async function seedMedusaSampleProducts() {
  const existing = await prisma.product.findUnique({
    where: { slug: "sample-band" },
    select: { id: true },
  });
  if (existing) {
    return;
  }
  await seedConfigurableSampleProducts({
    india: REGION_IDS.india,
    us: REGION_IDS.us,
  });
}

/** Drop legacy demo hotlinks (e.g. Unsplash); storefront uses placeholder until you add `/public` assets. */
async function stripRemoteProductImages() {
  await prisma.productImage.deleteMany({
    where: {
      OR: [
        { url: { startsWith: "http://" } },
        { url: { startsWith: "https://" } },
      ],
    },
  });
}

async function main() {
  await stripRemoteProductImages();
  await seedUsers();
  await seedRegions();
  await seedCatalog();
  await seedCollectionsAndOptions();
  await seedMedusaSampleProducts();
  await seedOrders();
  await seedReasons();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });