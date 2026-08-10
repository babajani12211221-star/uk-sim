import { PrismaClient } from "@prisma/client";

const supabaseUrl =
  "postgresql://postgres.iiyyclaurudjyfjgpzvp:4%21%3D%40.SGj%21%26%26RszL@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true";

const dbUrl = process.env.DATABASE_URL || supabaseUrl;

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



