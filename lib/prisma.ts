import { PrismaClient } from "@prisma/client";

let dbUrl = process.env.DATABASE_URL || "";

// If using Supabase connection pooler (port 6543), ensure pgbouncer=true is set
if (dbUrl.includes("6543") && !dbUrl.includes("pgbouncer=true")) {
  dbUrl += dbUrl.includes("?") ? "&pgbouncer=true" : "?pgbouncer=true";
}

if (dbUrl) {
  // Use connection_limit=3 for serverless environments (Vercel) to avoid exhausting pool
  if (!dbUrl.includes("connection_limit")) {
    dbUrl += dbUrl.includes("?") ? "&connection_limit=3" : "?connection_limit=3";
  }
  if (!dbUrl.includes("connect_timeout")) {
    dbUrl += "&connect_timeout=15";
  }
  if (!dbUrl.includes("pool_timeout")) {
    dbUrl += "&pool_timeout=15";
  }
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const isDatabaseConfigured = Boolean(
  process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0
);

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    datasources: isDatabaseConfigured
      ? {
          db: {
            url: dbUrl,
          },
        }
      : undefined,
    log: ["error"],
  });

globalForPrisma.prisma = prisma;
