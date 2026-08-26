import { PrismaClient } from "@prisma/client";

let dbUrl = process.env.DATABASE_URL || "";

// Auto-sanitize to force Port 5432 direct session pooler for Supabase (Prisma needs direct connection, not pgbouncer)
if (dbUrl.includes("6543") || dbUrl.includes("pgbouncer")) {
  dbUrl = dbUrl
    .replace(":6543", ":5432")
    .replace("?pgbouncer=true", "")
    .replace("&pgbouncer=true", "");
}

if (dbUrl) {
  if (!dbUrl.includes("connection_limit")) {
    dbUrl += dbUrl.includes("?") ? "&connection_limit=20" : "?connection_limit=20";
  }
  if (!dbUrl.includes("connect_timeout")) {
    dbUrl += "&connect_timeout=15";
  }
  if (!dbUrl.includes("pool_timeout")) {
    dbUrl += "&pool_timeout=15";
  }
}


const globalForPrisma = global as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    datasources: {
      db: {
        url: dbUrl,
      },
    },
    log: ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;




