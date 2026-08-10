import { prisma } from "./prisma";

export interface OrderItem {
  id: string;
  name: string;
  qty: number;
  price: number;
  image: string;
  carrier: string;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  landmark?: string;
  notes?: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod?: string;
  status: "Pending" | "Confirmed" | "Dispatched" | "Delivered" | "Cancelled";
  createdAt: string;
}

export function generateEnterpriseOrderId(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const dateTag = `${yy}${mm}${dd}`;
  const randCode = Math.floor(1000 + Math.random() * 9000);
  return `VOD-${dateTag}-${randCode}`;
}

export const INITIAL_MOCK_ORDERS: Order[] = [
  {
    id: "VOD-965182",
    customerName: "Maiores impedit ame",
    phone: "+1 (522) 443-7104",
    email: "customer1@gmail.com",
    city: "Islamabad",
    address: "House 42, Sector F-7/2, Islamabad",
    items: [
      {
        id: "voda-30",
        name: "Official Vodafone UK Pay-As-You-Go SIM Card",
        qty: 1,
        price: 3500,
        image: "/product pictures/Vodafone_img1_202304.jpg",
        carrier: "Vodafone UK",
      },
    ],
    totalAmount: 3500,
    paymentMethod: "Cash on Delivery",
    status: "Pending",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "VOD-786323",
    customerName: "SYED IRTIZA HUSSAIN RIZVI",
    phone: "0347342",
    email: "agha.irtiza.rizvi@gmail.com",
    city: "Karachi",
    address: "Vodafone Hub, Main Shahrah-e-Faisal, Karachi",
    items: [
      {
        id: "voda-30",
        name: "Official Vodafone UK Pay-As-You-Go SIM Card",
        qty: 1,
        price: 3500,
        image: "/product pictures/Vodafone_img1_202304.jpg",
        carrier: "Vodafone UK",
      },
    ],
    totalAmount: 3500,
    paymentMethod: "Cash on Delivery",
    status: "Pending",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: "VOD-891814",
    customerName: "Hamza",
    phone: "0343738",
    email: "hamza@gmail.com",
    city: "Karachi",
    address: "Block 13-D, Gulshan-e-Iqbal, Karachi",
    items: [
      {
        id: "tmo-unlimited",
        name: "Official T-Mobile USA Pay-As-You-Go SIM Card",
        qty: 1,
        price: 10500,
        image: "/product pictures/TMobile_img1_202304.jpg",
        carrier: "T-Mobile USA",
      },
    ],
    totalAmount: 10500,
    paymentMethod: "Cash on Delivery",
    status: "Delivered",
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: "VOD-508741",
    customerName: "Saqib Niazai",
    phone: "023443342",
    email: "saqib@gmail.com",
    city: "Karachi",
    address: "Phase 6, DHA, Karachi",
    items: [
      {
        id: "voda-30",
        name: "Official Vodafone UK Pay-As-You-Go SIM Card",
        qty: 1,
        price: 3500,
        image: "/product pictures/Vodafone_img1_202304.jpg",
        carrier: "Vodafone UK",
      },
    ],
    totalAmount: 3500,
    paymentMethod: "Cash on Delivery",
    status: "Delivered",
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
  },
  {
    id: "VOD-135541",
    customerName: "Khan Sab",
    phone: "03009998877",
    email: "khansab@gmail.com",
    city: "Peshawar",
    address: "University Road, Peshawar",
    items: [
      {
        id: "voda-unlimited",
        name: "USA sim card for Only TikTok audience target & Increase RPM",
        qty: 1,
        price: 6500,
        image: "/product pictures/Vodafone_img2_202304.jpg",
        carrier: "Vodafone UK",
      },
    ],
    totalAmount: 6500,
    paymentMethod: "Cash on Delivery",
    status: "Pending",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: "VOD-739102",
    customerName: "Hamza Ahmed",
    phone: "03218765432",
    email: "hamza.ahmed@gmail.com",
    city: "Lahore",
    address: "Main Boulevard, Gulberg III, Lahore",
    items: [
      {
        id: "voda-unlimited",
        name: "Vodafone UK Unlimited Data",
        qty: 1,
        price: 5500,
        image: "/product pictures/Vodafone_img2_202304.jpg",
        carrier: "Vodafone UK",
      },
    ],
    totalAmount: 5500,
    paymentMethod: "Cash on Delivery",
    status: "Dispatched",
    createdAt: new Date(Date.now() - 3600000 * 30).toISOString(),
  },
  {
    id: "VOD-849201",
    customerName: "Muhammad Ali Khan",
    phone: "03001234567",
    email: "ali.khan@gmail.com",
    city: "Karachi",
    address: "PECHS Block 6, Karachi",
    items: [
      {
        id: "voda-30",
        name: "Official Vodafone UK Pay-As-You-Go SIM Card",
        qty: 3,
        price: 16500,
        image: "/product pictures/Vodafone_img1_202304.jpg",
        carrier: "Vodafone UK",
      },
    ],
    totalAmount: 16500,
    paymentMethod: "Cash on Delivery",
    status: "Pending",
    createdAt: new Date(Date.now() - 3600000 * 36).toISOString(),
  },
];

function mapPrismaOrder(o: any): Order {
  return {
    id: o.orderNumber,
    customerName: o.customerName,
    phone: o.phone,
    email: o.email || "",
    city: o.city,
    address: o.address,
    landmark: o.landmark || "",
    notes: o.notes || "",
    totalAmount: o.totalAmount,
    paymentMethod: (o.paymentMethod as "Cash on Delivery") || "Cash on Delivery",
    status: (o.status as Order["status"]) || "Pending",
    createdAt: o.createdAt instanceof Date ? o.createdAt.toISOString() : o.createdAt || new Date().toISOString(),
    items: (o.items || []).map((i: any) => ({
      id: i.id,
      name: i.name,
      qty: i.qty,
      price: i.price,
      image: i.image,
      carrier: i.carrier,
    })),
  };
}

export const IN_MEMORY_NEW_ORDERS: Order[] = [];

export async function getStoredOrdersAsync(): Promise<Order[]> {
  try {
    const dbOrders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    const mappedDbOrders = dbOrders.map(mapPrismaOrder);

    // If PostgreSQL database has records, DB is our SINGLE SOURCE OF TRUTH!
    if (mappedDbOrders.length > 0) {
      const allCombined = [...mappedDbOrders, ...IN_MEMORY_NEW_ORDERS];
      const seen = new Set<string>();
      const uniqueOrders: Order[] = [];
      for (const o of allCombined) {
        if (!seen.has(o.id)) {
          seen.add(o.id);
          uniqueOrders.push(o);
        }
      }
      return uniqueOrders;
    }

    // Only if database has 0 records, fallback to initial mock list
    return INITIAL_MOCK_ORDERS;
  } catch (err) {
    console.error("[Prisma ORM Warning] Using fallback initial orders:", err);
    const allCombined = [...IN_MEMORY_NEW_ORDERS, ...INITIAL_MOCK_ORDERS];
    const seen = new Set<string>();
    const uniqueOrders: Order[] = [];
    for (const o of allCombined) {
      if (!seen.has(o.id)) {
        seen.add(o.id);
        uniqueOrders.push(o);
      }
    }
    return uniqueOrders;
  }
}

export async function getOrderById(orderNumber: string): Promise<Order | null> {
  const cleanId = orderNumber.trim().replace(/^#/, "");
  const normDashSearch = cleanId.replace(/[\u2010-\u2015\u2212]/g, "-");

  try {
    // 1. Always check database FIRST for ground truth
    let dbOrder = await prisma.order.findUnique({
      where: { orderNumber: normDashSearch },
      include: { items: true },
    });

    if (!dbOrder) {
      dbOrder = await prisma.order.findFirst({
        where: {
          OR: [
            { orderNumber: { equals: normDashSearch, mode: "insensitive" } },
            { orderNumber: { equals: cleanId, mode: "insensitive" } },
            { phone: { contains: cleanId.replace(/\D/g, "") } },
          ],
        },
        include: { items: true },
      });
    }

    if (dbOrder) {
      const mapped = mapPrismaOrder(dbOrder);
      // Sync memory cache with DB
      const memIdx = IN_MEMORY_NEW_ORDERS.findIndex((o) => o.id === mapped.id);
      if (memIdx >= 0) IN_MEMORY_NEW_ORDERS[memIdx] = mapped;
      const mockIdx = INITIAL_MOCK_ORDERS.findIndex((o) => o.id === mapped.id);
      if (mockIdx >= 0) INITIAL_MOCK_ORDERS[mockIdx] = mapped;
      return mapped;
    }

    // 2. Fallback to memory or initial mock with normalized comparison
    const normTarget = cleanId.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

    const memoryMatch = IN_MEMORY_NEW_ORDERS.find(
      (o) => o.id.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() === normTarget || o.id === cleanId
    );
    if (memoryMatch) return memoryMatch;

    return (
      INITIAL_MOCK_ORDERS.find(
        (o) => o.id.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() === normTarget || o.id === cleanId
      ) || null
    );
  } catch (err) {
    const normTarget = cleanId.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    return (
      IN_MEMORY_NEW_ORDERS.find(
        (o) => o.id.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() === normTarget || o.id === cleanId
      ) ||
      INITIAL_MOCK_ORDERS.find(
        (o) => o.id.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() === normTarget || o.id === cleanId
      ) ||
      null
    );
  }
}

export async function addOrderAsync(order: Order): Promise<Order> {
  // Push into memory first for immediate zero-latency sync
  const existingIdx = IN_MEMORY_NEW_ORDERS.findIndex((o) => o.id === order.id);
  if (existingIdx >= 0) {
    IN_MEMORY_NEW_ORDERS[existingIdx] = order;
  } else {
    IN_MEMORY_NEW_ORDERS.unshift(order);
  }

  try {
    const created = await prisma.order.create({
      data: {
        orderNumber: order.id,
        customerName: order.customerName,
        phone: order.phone,
        email: order.email || null,
        city: order.city,
        address: order.address,
        landmark: order.landmark || null,
        notes: order.notes || null,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        status: order.status,
        items: {
          create: (order.items || []).map((item) => ({
            name: item.name,
            qty: item.qty,
            price: item.price,
            image: item.image,
            carrier: item.carrier,
          })),
        },
      },
      include: { items: true },
    });

    return mapPrismaOrder(created);
  } catch (err) {
    console.error("[Prisma ORM Error] Failed to create order in DB (memory fallback active):", err);
    return order;
  }
}

export function addOrder(order: Order): Order {
  const existingIdx = IN_MEMORY_NEW_ORDERS.findIndex((o) => o.id === order.id);
  if (existingIdx >= 0) {
    IN_MEMORY_NEW_ORDERS[existingIdx] = order;
  } else {
    IN_MEMORY_NEW_ORDERS.unshift(order);
  }

  addOrderAsync(order).catch((err) =>
    console.error("[Prisma Sync Error] Background addOrder failed:", err)
  );
  return order;
}

export async function updateOrderStatus(
  orderNumber: string,
  status: Order["status"]
): Promise<Order | null> {
  // 1. Immediately update in-memory cache and initial mock orders
  let targetOrder: Order | null = null;

  const memMatch = IN_MEMORY_NEW_ORDERS.find((o) => o.id === orderNumber);
  if (memMatch) {
    memMatch.status = status;
    targetOrder = memMatch;
  }

  const mockMatch = INITIAL_MOCK_ORDERS.find((o) => o.id === orderNumber);
  if (mockMatch) {
    mockMatch.status = status;
    if (!targetOrder) targetOrder = mockMatch;
  }

  try {
    // 2. Perform DB status update
    const res = await prisma.order.updateMany({
      where: { orderNumber },
      data: { status },
    });

    // 3. If order existed as a mock order not yet inserted into DB, insert it now with new status!
    if (res.count === 0 && targetOrder) {
      try {
        await prisma.order.create({
          data: {
            orderNumber: targetOrder.id,
            customerName: targetOrder.customerName,
            phone: targetOrder.phone,
            email: targetOrder.email || null,
            city: targetOrder.city,
            address: targetOrder.address,
            landmark: targetOrder.landmark || null,
            notes: targetOrder.notes || null,
            totalAmount: targetOrder.totalAmount,
            paymentMethod: targetOrder.paymentMethod || "Cash on Delivery",
            status: status,
            items: {
              create: (targetOrder.items || []).map((item) => ({
                name: item.name,
                qty: item.qty,
                price: item.price,
                image: item.image,
                carrier: item.carrier,
              })),
            },
          },
        });
      } catch (createErr) {
        console.error("[Prisma ORM Warning] Failed to insert updated mock order into DB:", createErr);
      }
    }

    return await getOrderById(orderNumber);
  } catch (err) {
    console.error(`[Prisma ORM Error] Failed to update order status for ${orderNumber}:`, err);
    return targetOrder || (await getOrderById(orderNumber));
  }
}

export async function deleteOrder(orderNumber: string): Promise<boolean> {
  // Remove from in-memory & mock arrays
  const memIdx = IN_MEMORY_NEW_ORDERS.findIndex((o) => o.id === orderNumber);
  if (memIdx >= 0) IN_MEMORY_NEW_ORDERS.splice(memIdx, 1);

  const mockIdx = INITIAL_MOCK_ORDERS.findIndex((o) => o.id === orderNumber);
  if (mockIdx >= 0) INITIAL_MOCK_ORDERS.splice(mockIdx, 1);

  try {
    await prisma.order.deleteMany({
      where: { orderNumber },
    });
    return true;
  } catch (err) {
    console.error(`[Prisma ORM Error] Failed to delete order ${orderNumber}:`, err);
    return true;
  }
}
