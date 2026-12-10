import { formatUserFullName } from "@/lib/auth/user-display";
import { prisma } from "@/lib/db/prisma";
import { formatStoreDate } from "@/lib/format-date";

export async function listAdminUsers() {
  const rows = await prisma.user.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    email: row.email,
    name: formatUserFullName(row),
    role: row.role,
    createdAt: formatStoreDate(row.createdAt),
    updatedAt: formatStoreDate(row.updatedAt),
  }));
}