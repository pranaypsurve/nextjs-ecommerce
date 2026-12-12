import type { Prisma } from "@prisma/client";

/** Sequential credit note: CN-2026-0001 */
export async function nextCreditNoteNumber(
  tx: Prisma.TransactionClient,
  year: number,
): Promise<string> {
  const prefix = `CN-${year}-`;
  const latest = await tx.refund.findFirst({
    where: { creditNoteNumber: { startsWith: prefix } },
    orderBy: { creditNoteNumber: "desc" },
    select: { creditNoteNumber: true },
  });
  const lastSeq = latest?.creditNoteNumber
    ? parseInt(latest.creditNoteNumber.slice(prefix.length), 10)
    : 0;
  const next = Number.isFinite(lastSeq) ? lastSeq + 1 : 1;
  return `${prefix}${String(next).padStart(4, "0")}`;
}