import { NextResponse } from "next/server";
import { getStoredOrdersAsync, addOrderAsync, Order } from "../../../lib/ordersStore";
import { sendOrderConfirmationEmail } from "../../../lib/email";
import { prisma } from "../../../lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET /api/orders - Fetch all orders live from PostgreSQL or perform lightweight delta check
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const checkCount = searchParams.get("checkCount");
    const lastCount = searchParams.get("lastCount");

    // Fast 1ms count check to prevent server crashes and database strain
    if (checkCount === "true") {
      try {
        const currentCount = await prisma.order.count();
        const prevCount = lastCount ? Number(lastCount) : -1;
        const hasChanged = currentCount !== prevCount;

        return NextResponse.json(
          { success: true, changed: hasChanged, count: currentCount },
          {
            status: 200,
            headers: {
              "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
            },
          }
        );
      } catch (err) {
        console.warn("[Orders API Count Check Pool Fallback]:", err);
        const orders = await getStoredOrdersAsync();
        const currentCount = orders.length;
        const prevCount = lastCount ? Number(lastCount) : -1;
        return NextResponse.json(
          { success: true, changed: currentCount !== prevCount, count: currentCount },
          { status: 200 }
        );
      }
    }

    const orders = await getStoredOrdersAsync();
    return NextResponse.json(
      { success: true, orders, count: orders.length },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

// POST /api/orders - Save new Cash on Delivery checkout order to PostgreSQL
export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.customerName || !body.phone || !body.address || !body.items) {
      return NextResponse.json(
        { success: false, message: "Missing required order fields" },
        { status: 400 }
      );
    }

    const now = new Date();
    const dateTag = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const orderId = body.id || `VOD-${dateTag}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: orderId,
      customerName: body.customerName,
      phone: body.phone,
      email: body.email || "",
      city: body.city || "Karachi",
      address: body.address,
      landmark: body.landmark || "",
      notes: body.notes || "",
      items: body.items,
      totalAmount: body.totalAmount || 3700,
      paymentMethod: "Cash on Delivery",
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    const savedOrder = await addOrderAsync(newOrder);

    // Fire-and-forget background email notification (non-blocking for fast sub-100ms response)
    sendOrderConfirmationEmail({
      orderId: savedOrder.id,
      customerName: savedOrder.customerName,
      phone: savedOrder.phone,
      email: savedOrder.email,
      city: savedOrder.city,
      address: savedOrder.address,
      items: savedOrder.items || [],
      totalAmount: savedOrder.totalAmount,
    }).catch((err) => {
      console.error("[Orders API Email Async Warning]:", err);
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully",
        order: savedOrder,
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to create order" },
      { status: 500 }
    );
  }
}
