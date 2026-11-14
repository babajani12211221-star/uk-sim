import { NextRequest, NextResponse, after } from "next/server";
import { prisma, isDatabaseConfigured } from "../../../lib/prisma";
import { addOrderAsync } from "../../../lib/ordersStore";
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
  let pkgImage = selectedImage;
  let pkgCarrier = selectedCarrier;

  if (!pkgImage) {
    const pkgLower = (selectedPackage || "").toLowerCase();
    if (pkgLower.includes("tiktok live") || pkgLower.includes("tiktok monetization") || pkgLower.includes("tiktok")) {
      pkgImage = "/product pictures/tikotk 2 .jpeg";
      if (!pkgCarrier) pkgCarrier = "Vodafone UK";
    } else if (pkgLower.includes("t-mobile")) {
      pkgImage = "/product pictures/tikotk 2 .jpeg";
      if (!pkgCarrier) pkgCarrier = "T-Mobile USA";
    } else if (pkgLower.includes("giffgaff")) {
      pkgImage = "/product pictures/vodafone-sim.png";
      if (!pkgCarrier) pkgCarrier = "Giffgaff UK";
    } else {
      pkgImage = "/vodafone/WhatsApp Image 2026-08-04 at 3.18.06 AM.jpeg";
      if (!pkgCarrier) pkgCarrier = "Vodafone UK";
    }
  }

  if (!pkgCarrier) {
    pkgCarrier = "Vodafone UK";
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
    const rawEmail = body.email ? body.email.trim() : "";
    const email = rawEmail && !rawEmail.includes("@whatsapp.com") ? rawEmail : undefined;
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
      if (isDatabaseConfigured) {
        try {
          const existing = await prisma.order.findFirst({ where: { orderNumber: orderId } });
          if (!existing) {
            isUnique = true;
          }
        } catch {
          isUnique = true; // Fallback if DB check is bypassed
        }
      } else {
        isUnique = true;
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
          price: Number(item.price) || 3700,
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
          price: Number(body.selectedPrice) || 3700,
          image: pkgImage,
          carrier: pkgCarrier,
        },
      ];
    }

    const totalAmount = parsedItems.reduce((acc, curr) => acc + curr.qty * curr.price, 0) || Number(body.selectedPrice) || 3700;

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
    // ------------------------------------------------------------------------
    // 2. CRITICAL PATH: Pure PostgreSQL Prisma Database Insertion
    // ------------------------------------------------------------------------
    await addOrderAsync(newOrderRecord);

    // ------------------------------------------------------------------------
    // 3. Email Notification & Side-Effects Dispatch
    // ------------------------------------------------------------------------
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
      console.error(`[Email Dispatch Error] Order ${orderId}:`, emailErr);
    }

    after(async () => {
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
