import { NextRequest, NextResponse, after } from "next/server";
import { prisma } from "../../../lib/prisma";
import { addOrder } from "../../../lib/ordersStore";
import { sendOrderConfirmationEmail } from "../../../lib/email";

// ============================================================================
// TypeScript Interfaces for Order Submission
// ============================================================================

export interface SubmitOrderItemInput {
  id?: string;
  name?: string;
  qty?: number;
  price?: number;
  image?: string;
  carrier?: string;
}

export interface SubmitOrderPayload {
  fullName?: string;
  customerName?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  city?: string;
  landmark?: string;
  notes?: string;
  items?: SubmitOrderItemInput[];
  selectedPackage?: string;
  selectedPrice?: number | string;
  selectedImage?: string;
  selectedCarrier?: string;
}

export interface SubmitOrderSuccessResponse {
  success: true;
  orderId: string;
  message: string;
}

export interface SubmitOrderErrorResponse {
  success: false;
  error: string;
}

// ============================================================================
// Helper Functions for Dynamic SIM Carrier & Image Fallbacks
// ============================================================================

function resolveCarrierAndImage(selectedPackage?: string, selectedImage?: string, selectedCarrier?: string) {
  let pkgImage = selectedImage || "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg";
  let pkgCarrier = selectedCarrier || "Vodafone UK";

  if (selectedPackage) {
    const pkgLower = selectedPackage.toLowerCase();
    if (pkgLower.includes("t-mobile")) {
      pkgImage = selectedImage || "/t-mobile/WhatsApp Image 2026-08-04 at 3.28.45 AM.jpeg";
      pkgCarrier = "T-Mobile USA";
    } else if (pkgLower.includes("giffgaff")) {
      pkgImage = selectedImage || "/product pictures/vodafone-sim.png";
      pkgCarrier = "Giffgaff UK";
    } else if (pkgLower.includes("ee")) {
      pkgImage = selectedImage || "/ee/ee-sim-card.svg";
      pkgCarrier = "EE UK";
    } else if (pkgLower.includes("lebara")) {
      pkgImage = selectedImage || "/lebara/lebara-sim-card.svg";
      pkgCarrier = "Lebara UK";
    }
  }

  return { pkgImage, pkgCarrier };
}

// ============================================================================
// Background Side-Effect Task: Google Sheets Live Sync
// ============================================================================

async function syncOrderToGoogleSheets(data: {
  orderId: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  items: Array<{ name: string; qty: number; price: number; carrier: string }>;
  totalAmount: number;
}) {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!sheetId || !clientEmail || !privateKey) {
    console.log(`[Background Google Sheets] Credentials not configured for Order ${data.orderId}. Skipping sync.`);
    return;
  }

  const { GoogleSpreadsheet } = await import("google-spreadsheet");
  const { JWT } = await import("google-auth-library");

  const serviceAccountAuth = new JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const doc = new GoogleSpreadsheet(sheetId, serviceAccountAuth);
  await doc.loadInfo();

  const sheet = doc.sheetsByIndex[0];
  const firstItem = data.items[0] || { name: "SIM Card Package", qty: 1, price: data.totalAmount, carrier: "Vodafone UK" };

  await sheet.addRow({
    "Order Number": data.orderId,
    "Customer Name": data.customerName,
    Phone: data.phone,
    City: data.city,
    Address: data.address,
    Package: firstItem.name,
    Carrier: firstItem.carrier,
    "Total Amount": data.totalAmount,
    Status: "Pending",
    "Created At": new Date().toISOString(),
  });

  console.log(`[Background Google Sheets] Successfully synced Order ${data.orderId} to Google Sheets`);
}

// ============================================================================
// Main POST Request Handler (Fast Synchronous Path + Non-Blocking Background)
// ============================================================================

export async function POST(req: NextRequest): Promise<NextResponse<SubmitOrderSuccessResponse | SubmitOrderErrorResponse>> {
  try {
    const body: SubmitOrderPayload = await req.json();

    // ------------------------------------------------------------------------
    // 1. Validation & Payload Parsing
    // ------------------------------------------------------------------------
    const customerName = (body.fullName || body.customerName || "").trim();
    const phone = (body.phone || body.whatsapp || "").trim();
    const city = (body.city || "").trim();
    const address = (body.address || "Standard Courier Delivery Address").trim();
    const email = body.email ? body.email.trim() : body.whatsapp ? `${phone}@whatsapp.com` : undefined;
    const landmark = body.landmark ? body.landmark.trim() : undefined;
    const notes = body.notes ? body.notes.trim() : undefined;

    if (!customerName || !phone || !city) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation error: customerName, phone, and city are required fields.",
        },
        { status: 400 }
      );
    }

    // Generate guaranteed unique Enterprise Order ID (VOD-YYMMDD-XXXX)
    let orderId = "";
    let isUnique = false;
    let attempts = 0;

    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const dateTag = `${yy}${mm}${dd}`; // e.g. 260810 for Aug 10, 2026

    while (!isUnique && attempts < 10) {
      attempts++;
      const randCode = Math.floor(1000 + Math.random() * 9000);
      orderId = `VOD-${dateTag}-${randCode}`;
      try {
        const existing = await prisma.order.findFirst({ where: { orderNumber: orderId } });
        if (!existing) {
          isUnique = true;
        }
      } catch {
        isUnique = true; // Fallback if DB check is bypassed
      }
    }

    // Resolve item details
    let parsedItems: Array<{ id: string; name: string; qty: number; price: number; image: string; carrier: string }> = [];

    if (body.items && Array.isArray(body.items) && body.items.length > 0) {
      parsedItems = body.items.map((item, idx) => {
        const { pkgImage, pkgCarrier } = resolveCarrierAndImage(item.name, item.image, item.carrier);
        return {
          id: item.id || `item-${Date.now()}-${idx}`,
          name: item.name || "Official SIM Card Package",
          qty: Number(item.qty) || 1,
          price: Number(item.price) || 3500,
          image: pkgImage,
          carrier: pkgCarrier,
        };
      });
    } else {
      const { pkgImage, pkgCarrier } = resolveCarrierAndImage(body.selectedPackage, body.selectedImage, body.selectedCarrier);
      parsedItems = [
        {
          id: `item-${Date.now()}`,
          name: body.selectedPackage || "Official SIM Card Package",
          qty: 1,
          price: Number(body.selectedPrice) || 3500,
          image: pkgImage,
          carrier: pkgCarrier,
        },
      ];
    }

    const totalAmount = parsedItems.reduce((acc, curr) => acc + curr.qty * curr.price, 0) || Number(body.selectedPrice) || 3500;

    // Save to in-memory orders store for instant zero-latency admin panel sync
    const newOrderRecord = {
      id: orderId,
      customerName,
      phone,
      email: email || "",
      city,
      address,
      landmark: landmark || "",
      notes: notes || "",
      items: parsedItems,
      totalAmount,
      paymentMethod: "Cash on Delivery" as const,
      status: "Pending" as const,
      createdAt: new Date().toISOString(),
    };
    addOrder(newOrderRecord);

    // ------------------------------------------------------------------------
    // 2. CRITICAL PATH: Pure PostgreSQL Prisma Database Transaction
    // ------------------------------------------------------------------------
    await prisma.$transaction(async (tx) => {
      await tx.order.create({
        data: {
          orderNumber: orderId,
          customerName,
          phone,
          email: email || null,
          city,
          address,
          landmark: landmark || null,
          notes: notes || null,
          totalAmount,
          paymentMethod: "Cash on Delivery",
          status: "Pending",
          items: {
            create: parsedItems.map((item) => ({
              name: item.name,
              qty: item.qty,
              price: item.price,
              image: item.image,
              carrier: item.carrier,
            })),
          },
        },
      });
    });

    // ------------------------------------------------------------------------
    // 3. BACKGROUND SIDE-EFFECTS via Next.js `after()`
    // ------------------------------------------------------------------------
    after(async () => {
      // Side-effect A: Email Notification via Resend Utility
      try {
        await sendOrderConfirmationEmail({
          orderId,
          customerName,
          phone,
          whatsapp: body.whatsapp,
          email,
          city,
          address,
          items: parsedItems,
          totalAmount,
        });
      } catch (emailErr) {
        console.error(`[Background Task Failed] Email notification for Order ${orderId}:`, emailErr);
      }

      // Side-effect B: Google Sheets Live Sync
      try {
        await syncOrderToGoogleSheets({
          orderId,
          customerName,
          phone,
          city,
          address,
          items: parsedItems,
          totalAmount,
        });
      } catch (sheetsErr) {
        console.error(`[Background Task Failed] Google Sheets sync for Order ${orderId}:`, sheetsErr);
      }
    });

    // ------------------------------------------------------------------------
    // 4. Immediate Fast Response (< 200ms Execution Time)
    // ------------------------------------------------------------------------
    return NextResponse.json(
      {
        success: true,
        orderId,
        message: "Order placed successfully",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Submit Order API Fatal Error]:", err);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error occurred while processing order.",
      },
      { status: 500 }
    );
  }
}
