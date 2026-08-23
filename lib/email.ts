import { Resend } from "resend";
import nodemailer from "nodemailer";

// ============================================================================
// TypeScript Interfaces for Transactional Emails
// ============================================================================

export interface OrderEmailItem {
  name: string;
  qty: number;
  price: number;
  carrier?: string;
  image?: string;
}

export interface OrderEmailData {
  orderId: string;
  customerName: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  city: string;
  address: string;
  items: OrderEmailItem[];
  totalAmount: number;
}

// ============================================================================
// Email Template Generator
// ============================================================================

export function buildOrderEmailHtml(data: OrderEmailData): string {
  const firstItem = data.items[0] || {
    name: "Official SIM Card Package",
    carrier: "Vodafone UK",
    image: "/product pictures/Vodafone_img1_202304.jpg",
  };

  const itemCarrier = firstItem.carrier || "Vodafone UK";
  const itemName = firstItem.name;
  const formattedPrice = `Rs. ${data.totalAmount.toLocaleString()}`;
  const cleanWaPhone = (data.whatsapp || data.phone || "").replace(/\D/g, "").replace(/^0/, "92");

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#334155;">
  <div style="max-width:760px;width:100%;margin:32px auto;background-color:#ffffff;border-radius:18px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06);border:1px solid #e2e8f0;">
    <div style="background:#E60000;height:5px;width:100%;"></div>
    
    <div style="padding:36px 44px 24px;border-bottom:1px solid #f1f5f9;">
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td>
            <div style="color:#E60000;font-weight:700;font-size:13px;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:4px;">
              Vodafone SIM Hub
            </div>
            <h1 style="margin:0;font-size:22px;font-weight:700;color:#0f172a;">
              New Order Received
            </h1>
          </td>
          <td style="text-align:right;vertical-align:middle;">
            <span style="background:#fff1f2;color:#e11d48;font-size:13px;font-weight:700;padding:6px 16px;border-radius:8px;border:1px solid #ffe4e6;font-family:monospace;">
              #${data.orderId}
            </span>
          </td>
        </tr>
      </table>
    </div>

    <div style="padding:36px 44px;">
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:24px;margin-bottom:32px;">
        <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:16px;">
          Ordered Package Details
        </div>
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="vertical-align:top;">
              <div style="font-size:11px;font-weight:700;color:#E60000;text-transform:uppercase;margin-bottom:4px;">
                ${itemCarrier}
              </div>
              <div style="font-size:17px;font-weight:700;color:#0f172a;line-height:1.4;margin-bottom:8px;">
                ${itemName}
              </div>
              <div style="font-size:18px;font-weight:800;color:#E60000;">
                ${formattedPrice} <span style="font-size:12px;color:#64748b;font-weight:500;">(Cash on Delivery)</span>
              </div>
            </td>
          </tr>
        </table>
      </div>

      <div style="margin-bottom:36px;">
        <div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:16px;">
          Customer & Delivery Information
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:14px;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
          <tr style="border-bottom:1px solid #f1f5f9;background:#ffffff;">
            <td style="padding:13px 20px;color:#64748b;font-weight:500;width:30%;">Customer Name</td>
            <td style="padding:13px 20px;color:#0f172a;font-weight:600;">${data.customerName}</td>
          </tr>
          <tr style="border-bottom:1px solid #f1f5f9;background:#f8fafc;">
            <td style="padding:13px 20px;color:#64748b;font-weight:500;">Phone Number</td>
            <td style="padding:13px 20px;color:#0f172a;font-weight:600;font-family:monospace;">${data.phone}</td>
          </tr>
          <tr style="border-bottom:1px solid #f1f5f9;background:#ffffff;">
            <td style="padding:13px 20px;color:#64748b;font-weight:500;">Delivery Address</td>
            <td style="padding:13px 20px;color:#0f172a;font-weight:500;">${data.address}</td>
          </tr>
          <tr style="background:#f8fafc;">
            <td style="padding:13px 20px;color:#64748b;font-weight:500;">City</td>
            <td style="padding:13px 20px;color:#0f172a;font-weight:600;">${data.city}</td>
          </tr>
        </table>
      </div>

      <div style="text-align:center;margin-top:28px;">
        <a href="https://wa.me/${cleanWaPhone}?text=Hi%20${encodeURIComponent(data.customerName)},%20your%20SIM%20order%20%23${data.orderId}%20details%20have%20been%20received!" 
           style="display:inline-flex;align-items:center;justify-content:center;background:#25D366;color:#ffffff;font-weight:700;font-size:15px;padding:15px 36px;border-radius:12px;text-decoration:none;">
          <span>Chat with Customer on WhatsApp →</span>
        </a>
      </div>
    </div>

    <div style="padding:22px 40px;background:#f8fafc;border-top:1px solid #f1f5f9;text-align:center;font-size:12px;color:#94a3b8;">
      Vodafone Pakistan SIM Hub • Official Automated Dispatch System
    </div>
  </div>
</body>
</html>
  `;
}

// ============================================================================
// Core Email Dispatcher via Resend API or Gmail SMTP
// ============================================================================

export async function sendOrderConfirmationEmail(orderData: OrderEmailData): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL || "sweetsameer135@gmail.com";
  const gmailUser = (process.env.GMAIL_USER || "sweetsameer135@gmail.com").split(",")[0].trim();
  const rawPass = process.env.GMAIL_PASS || process.env.GMAIL_APP_PASSWORD || "vymvgjyrfxuuthpf";
  const gmailPass = rawPass ? rawPass.replace(/\s+/g, "") : "";
  const resendApiKey = process.env.RESEND_API_KEY;

  // Send notification email directly to admin/store owner & additional recipients
  const recipientEmail = adminEmail;
  const recipientList = recipientEmail
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

  // 1. Try Gmail SMTP with port 465 / 587 fallback
  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });

      const emailSubject = `📦 New SIM Order #${orderData.orderId} - ${orderData.customerName} (${orderData.city})`;
      const html = buildOrderEmailHtml(orderData);

      await transporter.sendMail({
        from: `Vodafone SIM Hub <${gmailUser}>`,
        to: recipientList.join(", "),
        subject: emailSubject,
        html,
      });

      console.log(`[Gmail SMTP Success] Delivered notification for Order ${orderData.orderId} to ${recipientList.join(", ")}`);
      return true;
    } catch (gmailErr) {
      console.error(`[Gmail SMTP Error Port 465] Order ${orderData.orderId}:`, gmailErr);
      try {
        const fallbackTransporter = nodemailer.createTransport({
          host: "smtp.gmail.com",
          port: 587,
          secure: false,
          auth: {
            user: gmailUser,
            pass: gmailPass,
          },
        });
        const emailSubject = `📦 New SIM Order #${orderData.orderId} - ${orderData.customerName} (${orderData.city})`;
        const html = buildOrderEmailHtml(orderData);

        await fallbackTransporter.sendMail({
          from: `Vodafone SIM Hub <${gmailUser}>`,
          to: recipientList.join(", "),
          subject: emailSubject,
          html,
        });
        console.log(`[Gmail SMTP Success Port 587] Delivered notification for Order ${orderData.orderId} to ${recipientList.join(", ")}`);
        return true;
      } catch (fallbackErr) {
        console.error(`[Gmail SMTP Error Port 587] Order ${orderData.orderId}:`, fallbackErr);
      }
    }
  }

  // 2. Try Resend API if RESEND_API_KEY is configured
  if (resendApiKey) {
    try {
      const fromEmail = process.env.RESEND_FROM_EMAIL || "Vodafone SIM Hub <orders@resend.dev>";
      const resend = new Resend(resendApiKey);
      const emailSubject = `📦 New SIM Order #${orderData.orderId} - ${orderData.customerName} (${orderData.city})`;
      const html = buildOrderEmailHtml(orderData);

      const { error } = await resend.emails.send({
        from: fromEmail,
        to: recipientList,
        subject: emailSubject,
        html,
      });

      if (!error) {
        console.log(`[Resend Email Success] Delivered notification for Order ${orderData.orderId} to ${recipientList.join(", ")}`);
        return true;
      }
      console.error(`[Resend Email Error] Order ${orderData.orderId}:`, error);
    } catch (resendErr) {
      console.error(`[Resend Email Exception] Order ${orderData.orderId}:`, resendErr);
    }
  }

  console.warn(`[Email Notice] Neither Gmail App Password nor Resend API Key succeeded for Order ${orderData.orderId}.`);
  return false;
}

export async function sendOtpEmailResend(email: string, otp: string): Promise<boolean> {
  const gmailUser = (process.env.GMAIL_USER || process.env.ADMIN_EMAIL || "sweetsameer135@gmail.com").split(",")[0].trim();
  const rawPass = process.env.GMAIL_PASS || process.env.GMAIL_APP_PASSWORD || "vymvgjyrfxuuthpf";
  const gmailPass = rawPass ? rawPass.replace(/\s+/g, "") : "";
  const resendApiKey = process.env.RESEND_API_KEY;

  const subject = `🔐 ${otp} is your Vodafone Admin Password Reset Code`;
  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:sans-serif;background:#f1f5f9;padding:20px;">
  <div style="max-width:500px;margin:0 auto;background:#fff;padding:30px;border-radius:16px;">
    <h2 style="color:#E60000;">Admin Password Reset</h2>
    <p>Use verification code below to reset your password:</p>
    <div style="font-size:32px;font-weight:900;letter-spacing:6px;color:#E60000;margin:20px 0;">${otp}</div>
    <p style="font-size:12px;color:#64748b;">Valid for 10 minutes.</p>
  </div>
</body>
</html>
  `;

  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: gmailUser, pass: gmailPass },
      });
      await transporter.sendMail({
        from: `Vodafone Admin Security <${gmailUser}>`,
        to: email,
        subject,
        html,
      });
      console.log(`[Gmail SMTP Success] Sent reset code to ${email}`);
      return true;
    } catch (err) {
      console.error(`[Gmail SMTP Error] Failed to send OTP to ${email}:`, err);
    }
  }

  if (resendApiKey) {
    try {
      const fromEmail = process.env.RESEND_FROM_EMAIL || "Vodafone Admin Security <security@resend.dev>";
      const resend = new Resend(resendApiKey);
      await resend.emails.send({
        from: fromEmail,
        to: email,
        subject,
        html,
      });
      console.log(`[Resend OTP Success] Sent reset code to ${email}`);
      return true;
    } catch (err) {
      console.error(`[Resend OTP Error] Failed to send OTP to ${email}:`, err);
    }
  }

  return false;
}
