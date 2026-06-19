import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function getDatabaseUrl() {
  if (process.env.NODE_ENV === "production") {
    return process.env.DATABASE_URL;
  }

  return process.env.LOCAL_DATABASE_URL;
}

const databaseUrl = getDatabaseUrl();

if (!databaseUrl) {
  throw new Error(
    `Database URL not found for NODE_ENV="${process.env.NODE_ENV}". ` +
      `Expected ${process.env.NODE_ENV === "production" ? "DATABASE_URL" : "LOCAL_DATABASE_URL"}.`,
  );
}

const adapter = new PrismaPg({
  connectionString: databaseUrl,
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
