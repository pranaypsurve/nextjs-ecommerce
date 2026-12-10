import { prisma } from "@/lib/db/prisma";
import { formatStoreDate } from "@/lib/format-date";

export async function listReturnReasons() {
  const rows = await prisma.returnReason.findMany({
    where: { deletedAt: null },
    orderBy: { label: "asc" },
  });
  return rows.map((row) => ({
    id: row.id,
    value: row.value,
    label: row.label,
    description: row.description,
    updatedAt: formatStoreDate(row.updatedAt),
  }));
}

export async function getReturnReasonById(id: number) {
  return prisma.returnReason.findFirst({
    where: { id, deletedAt: null },
  });
}

export async function getRefundReasonById(id: number) {
  return prisma.refundReason.findFirst({
    where: { id, deletedAt: null },
  });
}

export async function listRefundReasons() {
  const rows = await prisma.refundReason.findMany({
    where: { deletedAt: null },
    orderBy: { label: "asc" },
  });
  return rows.map((row) => ({
    id: row.id,
    value: row.value,
    label: row.label,
    description: row.description,
    updatedAt: formatStoreDate(row.updatedAt),
  }));
}