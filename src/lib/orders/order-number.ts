import { randomBytes } from "node:crypto";

import type { Prisma } from "@prisma/client";

const ALPHANUM = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomSuffix(length = 6): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHANUM[bytes[i]! % ALPHANUM.length];
  }
  return out;
}

export function formatOrderNumber(year = new Date().getUTCFullYear()): string {
  return `ORD-${year}-${randomSuffix(6)}`;
}

type Tx = Prisma.TransactionClient;

export async function generateUniqueOrderNumber(
  tx: Tx,
  maxAttempts = 8,
): Promise<string> {
  const year = new Date().getUTCFullYear();
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const orderNumber = formatOrderNumber(year);
    const existing = await tx.order.findUnique({
      where: { orderNumber },
      select: { id: true },
    });
    if (!existing) {
      return orderNumber;
    }
  }
  throw new Error("ORDER_NUMBER_COLLISION");
}