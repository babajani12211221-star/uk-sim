import { PrismaClient } from "@prisma/client";

const supabaseUrl =
  "postgresql://postgres.iiyyclaurudjyfjgpzvp:4%21%3D%40.SGj%21%26%26RszL@aws-0-ap-south-1.pooler.supabase.com:5432/postgres";

let dbUrl = process.env.DATABASE_URL || supabaseUrl;

// Auto-sanitize Vercel env vars to force Port 5432 direct session pooler for Supabase
if (dbUrl.includes("6543") || dbUrl.includes("pgbouncer")) {
  dbUrl = dbUrl
    .replace(":6543", ":5432")
    .replace("?pgbouncer=true", "")
    .replace("&pgbouncer=true", "");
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




