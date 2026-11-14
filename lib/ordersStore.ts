import { prisma, isDatabaseConfigured } from "./prisma";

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

// In-Memory Order Cache for real live database orders
export const INITIAL_MOCK_ORDERS: Order[] = [];

let inMemoryOrdersStore: Order[] = [];

function mapPrismaOrder(o: Record<string, unknown>): Order {
  const itemsArray = Array.isArray(o.items) ? o.items : [];
  const rawEmail = String(o.email || "").trim();
  const cleanEmail = rawEmail && !rawEmail.includes("@whatsapp.com") ? rawEmail : "";
  return {
    id: String(o.orderNumber || ""),
    customerName: String(o.customerName || ""),
    phone: String(o.phone || ""),
    email: cleanEmail,
    city: String(o.city || ""),
    address: String(o.address || ""),
    landmark: String(o.landmark || ""),
    notes: String(o.notes || ""),
    totalAmount: Number(o.totalAmount || 0),
    paymentMethod: String(o.paymentMethod || "Cash on Delivery"),
    status: (o.status as Order["status"]) || "Pending",
    createdAt: o.createdAt instanceof Date ? o.createdAt.toISOString() : String(o.createdAt || new Date().toISOString()),
    items: itemsArray.map((i: Record<string, unknown>) => ({
      id: String(i.id || ""),
      name: String(i.name || ""),
      qty: Number(i.qty || 1),
      price: Number(i.price || 0),
      image: String(i.image || ""),
      carrier: String(i.carrier || ""),
    })),
  };
}

// Get all orders (PostgreSQL + In-Memory merge)
export async function getStoredOrdersAsync(): Promise<Order[]> {
  if (!isDatabaseConfigured) {
    return inMemoryOrdersStore;
  }

  try {
    const dbOrders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    const mapped = dbOrders.map(mapPrismaOrder);
    
    // Merge DB orders with inMemoryOrdersStore to ensure no order is lost
    const dbIds = new Set(mapped.map((o) => o.id));
    const extraMem = inMemoryOrdersStore.filter((o) => !dbIds.has(o.id));
    return [...mapped, ...extraMem];
  } catch (err) {
    console.error("[Prisma DB Warning] getStoredOrdersAsync falling back to memory store:", err);
    return inMemoryOrdersStore;
  }
}

export async function getOrderById(orderNumber: string): Promise<Order | null> {
  const cleanId = orderNumber.trim().replace(/^#/, "");
  const normSearch = cleanId.replace(/[\u2010-\u2015\u2212\u2013\u2014–—]/g, "-").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

  const allOrders = await getStoredOrdersAsync();
  const match = allOrders.find((o) => {
    const normOId = o.id.replace(/[\u2010-\u2015\u2212\u2013\u2014–—]/g, "-").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    const normPhone = o.phone.replace(/\D/g, "");
    return (
      normOId === normSearch ||
      o.id.toLowerCase() === cleanId.toLowerCase() ||
      (normSearch.length >= 7 && normPhone.includes(normSearch))
    );
  });

  return match || null;
}

export async function addOrderAsync(order: Order): Promise<Order> {
  // Always store in memory store first for immediate tracking availability
  const existingIdx = inMemoryOrdersStore.findIndex((o) => o.id === order.id);
  if (existingIdx >= 0) {
    inMemoryOrdersStore[existingIdx] = order;
  } else {
    inMemoryOrdersStore.unshift(order);
  }

  if (!isDatabaseConfigured) {
    return order;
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
    console.error("[Prisma DB Error] addOrderAsync DB write skipped, using memory store:", err);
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
  const idx = inMemoryOrdersStore.findIndex((o) => o.id === orderNumber);
  if (idx >= 0) {
    inMemoryOrdersStore[idx].status = status;
  }

  if (!isDatabaseConfigured) {
    return idx >= 0 ? inMemoryOrdersStore[idx] : null;
  }

  try {
    await prisma.order.updateMany({
      where: { orderNumber },
      data: { status },
    });
    return await getOrderById(orderNumber);
  } catch (err) {
    console.error(`[Prisma DB Error] updateOrderStatus failed for ${orderNumber}:`, err);
    return idx >= 0 ? inMemoryOrdersStore[idx] : null;
  }
}

export async function deleteOrder(orderNumber: string): Promise<boolean> {
  inMemoryOrdersStore = inMemoryOrdersStore.filter((o) => o.id !== orderNumber);
  if (!isDatabaseConfigured) {
    return true;
  }

  try {
    await prisma.order.deleteMany({
      where: { orderNumber },
    });
    return true;
  } catch (err) {
    console.error(`[Prisma DB Error] deleteOrder failed for ${orderNumber}:`, err);
    return true;
  }
}
