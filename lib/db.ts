import { PrismaClient } from "@prisma/client";

// Reuse a single PrismaClient across hot reloads / serverless invocations to
// avoid exhausting database connections (the standard globalThis singleton).
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

// Whether a database connection string is configured. Used by the public read
// helpers to skip the query entirely when DATABASE_URL is absent (e.g. during
// `next build` on a host where the env var is not set), so they return the
// hardcoded defaults without even attempting — and logging — a failed query.
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
