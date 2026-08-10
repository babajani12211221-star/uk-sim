const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "postgresql://postgres.iiyyclaurudjyfjgpzvp:4%21%3D%40.SGj%21%26%26RszL@aws-0-ap-south-1.pooler.supabase.com:5432/postgres",
    },
  },
});

async function main() {
  try {
    console.log("Cleaning up all orders and order items from Supabase PostgreSQL database...");
    const deletedItems = await prisma.orderItem.deleteMany({});
    const deletedOrders = await prisma.order.deleteMany({});
    console.log(`SUCCESS: Deleted ${deletedItems.count} order items and ${deletedOrders.count} orders from Supabase DB.`);
  } catch (err) {
    console.error("ERROR cleaning database:", err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
