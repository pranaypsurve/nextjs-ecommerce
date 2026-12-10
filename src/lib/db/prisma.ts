import { PrismaClient } from "@prisma/client";

/** Node/PG session: treat bare timestamps as UTC (DB columns are Timestamptz). */
if (!process.env.TZ) {
  process.env.TZ = "UTC";
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });
}

function clientHasCurrentSchema(client: PrismaClient): boolean {
  return "returnReason" in client && "refundReason" in client;
}

let prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  if (!clientHasCurrentSchema(prisma)) {
    prisma = createPrismaClient();
  }
  globalForPrisma.prisma = prisma;
}

export { prisma };