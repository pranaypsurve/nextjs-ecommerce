import { formatUserFullName } from "@/lib/auth/user-display";
import { prisma } from "@/lib/db/prisma";
import { formatStoreDate } from "@/lib/format-date";

export async function listAdminCustomers() {
  const users = await prisma.user.findMany({
    where: { deletedAt: null, role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
  });

  const results = await Promise.all(
    users.map(async (user) => {
      const orders = await prisma.order.findMany({
        where: { email: user.email },
        select: { totalCents: true },
      });
      const totalSpentCents = orders.reduce(
        (sum, order) => sum + order.totalCents,
        0,
      );

      return {
        id: user.id,
        name: formatUserFullName(user),
        email: user.email,
        ordersCount: orders.length,
        totalSpentCents,
        joinedAt: formatStoreDate(user.createdAt),
      };
    }),
  );

  return results;
}