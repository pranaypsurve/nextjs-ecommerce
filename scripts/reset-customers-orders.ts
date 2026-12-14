/**
 * Removes all orders, carts, and customer accounts; ensures a single admin login.
 * Catalog (products, categories, etc.) is kept.
 *
 * Usage: npx tsx scripts/reset-customers-orders.ts
 */
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = "admin@admin.com";
const ADMIN_PASSWORD = "admin123";

const prisma = new PrismaClient();

async function main() {
  console.log("Clearing orders and related data…");

  await prisma.orderAuditLog.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.orderAddress.deleteMany();
  await prisma.order.deleteMany();

  console.log("Clearing carts…");
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();

  console.log("Removing customer users and sessions…");
  await prisma.session.deleteMany({
    where: {
      user: { role: { not: Role.ADMIN }, email: { not: ADMIN_EMAIL } },
    },
  });

  await prisma.userAddress.deleteMany({
    where: { user: { role: Role.CUSTOMER } },
  });

  const removed = await prisma.user.deleteMany({
    where: {
      OR: [
        { role: Role.CUSTOMER },
        { role: Role.SUPPORT },
        {
          role: Role.ADMIN,
          email: { not: ADMIN_EMAIL },
        },
      ],
    },
  });

  console.log(`Deleted ${removed.count} non-admin user(s).`);

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      firstName: "Admin",
      lastName: "User",
      role: Role.ADMIN,
      passwordHash,
      deletedAt: null,
      phone: null,
    },
    create: {
      email: ADMIN_EMAIL,
      firstName: "Admin",
      lastName: "User",
      role: Role.ADMIN,
      passwordHash,
    },
  });

  await prisma.session.deleteMany({
    where: { user: { email: ADMIN_EMAIL } },
  });

  console.log(`Admin ready: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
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