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
    const testId = "VOD-TEST-" + Math.floor(1000 + Math.random() * 9000);
    const order = await prisma.order.create({
      data: {
        orderNumber: testId,
        customerName: "Supabase Test User",
        phone: "03001234567",
        city: "Karachi",
        address: "Test Address 123",
        totalAmount: 1500,
        paymentMethod: "Cash on Delivery",
        status: "Pending",
        items: {
          create: [
            {
              name: "Test SIM Card",
              qty: 1,
              price: 1500,
              image: "/product pictures/Vodafone_img1_202304.jpg",
              carrier: "Vodafone UK",
            },
          ],
        },
      },
    });
    console.log("SUCCESS_CREATED_ORDER:", JSON.stringify(order, null, 2));
  } catch (err) {
    console.error("ERROR_CREATING_ORDER:", err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
