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

export const INITIAL_MOCK_ORDERS: Order[] = [];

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

// Direct 100% PostgreSQL DB Queries via Prisma ORM
export async function getStoredOrdersAsync(): Promise<Order[]> {
  try {
    const dbOrders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return dbOrders.map(mapPrismaOrder);
  } catch (err) {
    console.error("[Prisma DB Error] getStoredOrdersAsync failed:", err);
    return [];
  }
}

export async function getOrderById(orderNumber: string): Promise<Order | null> {
  const cleanId = orderNumber.trim().replace(/^#/, "");
  const normDashSearch = cleanId.replace(/[\u2010-\u2015\u2212]/g, "-");

  try {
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
      return mapPrismaOrder(dbOrder);
    }
    return null;
  } catch (err) {
    console.error("[Prisma DB Error] getOrderById failed:", err);
    return null;
  }
}

export async function addOrderAsync(order: Order): Promise<Order> {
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
        paymentMethod: order.paymentMethod || "Cash on Delivery",
        status: order.status || "Pending",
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
    console.error("[Prisma DB Error] addOrderAsync failed:", err);
    return order;
  }
}

export function addOrder(order: Order): Order {
  addOrderAsync(order).catch((err) =>
    console.error("[Prisma DB Error] Background addOrder failed:", err)
  );
  return order;
}

export async function updateOrderStatus(
  orderNumber: string,
  status: Order["status"]
): Promise<Order | null> {
  try {
    await prisma.order.updateMany({
      where: { orderNumber },
      data: { status },
    });
    return await getOrderById(orderNumber);
  } catch (err) {
    console.error(`[Prisma DB Error] updateOrderStatus failed for ${orderNumber}:`, err);
    return null;
  }
}

export async function deleteOrder(orderNumber: string): Promise<boolean> {
  try {
    await prisma.order.deleteMany({
      where: { orderNumber },
    });
    return true;
  } catch (err) {
    console.error(`[Prisma DB Error] deleteOrder failed for ${orderNumber}:`, err);
    return false;
  }
}
