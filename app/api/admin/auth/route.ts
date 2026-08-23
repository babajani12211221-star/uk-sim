import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { SignJWT } from "jose";
import { sendOtpEmailResend } from "../../../../lib/email";

const credsPath = path.join(process.cwd(), "data", "admin-credentials.json");
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "vodafone_super_secret_jwt_key_2026_prod_secure_99"
);

interface AdminCredentials {
  email: string;
  password: string;
  otp: string | null;
  otpExpiresAt: number | null;
}

let memoryCreds: AdminCredentials | null = null;

function getAdminCreds(): AdminCredentials {
  if (memoryCreds) {
    return memoryCreds;
  }

  try {
    if (fs.existsSync(credsPath)) {
      const data = JSON.parse(fs.readFileSync(credsPath, "utf-8"));
      memoryCreds = data;
      return data;
    }
  } catch {
    console.error("Skipped reading credentials file.");
  }

  const envEmail = process.env.ADMIN_EMAIL;
  const envPassword = process.env.ADMIN_PASSWORD;
  if (envEmail && envPassword) {
    memoryCreds = {
      email: envEmail,
      password: envPassword,
      otp: null,
      otpExpiresAt: null,
    };
    return memoryCreds;
  }

  memoryCreds = {
    email: process.env.ADMIN_EMAIL || "onlineshopepakistan@gmail.com",
    password: process.env.ADMIN_PASSWORD || "sameerali123",
    otp: null,
    otpExpiresAt: null,
  };
  return memoryCreds;
}

function saveAdminCreds(creds: AdminCredentials) {
  memoryCreds = creds;
  try {
    const dir = path.dirname(credsPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(credsPath, JSON.stringify(creds, null, 2), "utf-8");
  } catch {
    // File write safely skipped on serverless runtimes (Vercel)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, email, password, otp, newPassword } = body;

    const creds = getAdminCreds();

    // 1. LOGIN ACTION (AUTHENTICATE & ISSUE HTTP-ONLY JWT COOKIE)
    if (!action || action === "login") {
      const inputEmail = email || body.username;
      const inputPassword = password;

      if (!inputEmail || !inputPassword) {
        return NextResponse.json(
          { success: false, message: "Email/Username and Password are required" },
          { status: 400 }
        );
      }

      if (
        inputEmail.toLowerCase().trim() === creds.email.toLowerCase().trim() &&
        inputPassword === creds.password
      ) {
        // Generate signed Edge-compatible JWT
        const token = await new SignJWT({ email: creds.email, role: "admin" })
          .setProtectedHeader({ alg: "HS256" })
          .setIssuedAt()
          .setExpirationTime("24h")
          .sign(JWT_SECRET);

        const response = NextResponse.json(
          {
            success: true,
            message: "Authenticated successfully",
            admin: { email: creds.email },
          },
          { status: 200 }
        );

        // Attach Secure HTTP-Only Cookie
        response.cookies.set("admin_token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24, // 24 Hours
        });

        return response;
      } else {
        return NextResponse.json(
          { success: false, message: "Invalid admin email or password" },
          { status: 401 }
        );
      }
    }

    // 2. FORGOT PASSWORD ACTION
    if (action === "forgot-password") {
      if (!email) {
        return NextResponse.json(
          { success: false, message: "Registered email address is required" },
          { status: 400 }
        );
      }

      if (email.toLowerCase().trim() !== creds.email.toLowerCase().trim()) {
        return NextResponse.json(
          { success: false, message: "Email address not found in admin registry" },
          { status: 404 }
        );
      }

      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 10 * 60 * 1000;

      creds.otp = generatedOtp;
      creds.otpExpiresAt = expiresAt;
      saveAdminCreds(creds);

      await sendOtpEmailResend(creds.email, generatedOtp);

      return NextResponse.json(
        {
          success: true,
          message: `Security OTP sent to ${creds.email}. Please check your inbox.`,
        },
        { status: 200 }
      );
    }

    // 3. VERIFY OTP ACTION
    if (action === "verify-otp") {
      if (!otp) {
        return NextResponse.json(
          { success: false, message: "6-digit OTP code is required" },
          { status: 400 }
        );
      }

      if (!creds.otp || creds.otp !== otp.trim()) {
        return NextResponse.json(
          { success: false, message: "Incorrect OTP verification code" },
          { status: 400 }
        );
      }

      if (Date.now() > (creds.otpExpiresAt || 0)) {
        return NextResponse.json(
          { success: false, message: "OTP code has expired. Please request a new one." },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { success: true, message: "OTP code verified successfully" },
        { status: 200 }
      );
    }

    // 4. RESET PASSWORD ACTION
    if (action === "reset-password") {
      if (!otp || !newPassword) {
        return NextResponse.json(
          { success: false, message: "OTP and new password are required" },
          { status: 400 }
        );
      }

      if (!creds.otp || creds.otp !== otp.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid or expired OTP code" },
          { status: 400 }
        );
      }

      if (Date.now() > (creds.otpExpiresAt || 0)) {
        return NextResponse.json(
          { success: false, message: "OTP code has expired. Please request a new one." },
          { status: 400 }
        );
      }

      creds.password = newPassword;
      creds.otp = null;
      creds.otpExpiresAt = null;
      saveAdminCreds(creds);

      return NextResponse.json(
        {
          success: true,
          message: "Password updated successfully! You can now log in with your new password.",
        },
        { status: 200 }
      );
    }

    // 5. UPDATE PROFILE PASSWORD DIRECTLY
    if (action === "update-profile-password") {
      const { currentPassword } = body;

      if (!currentPassword || currentPassword !== creds.password) {
        return NextResponse.json(
          { success: false, message: "Incorrect current admin password" },
          { status: 401 }
        );
      }

      if (!newPassword || newPassword.length < 1) {
        return NextResponse.json(
          { success: false, message: "New password cannot be empty" },
          { status: 400 }
        );
      }

      creds.password = newPassword;
      creds.otp = null;
      creds.otpExpiresAt = null;
      saveAdminCreds(creds);

      return NextResponse.json(
        {
          success: true,
          message: "Admin password updated successfully!",
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Invalid action type" },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Admin Auth Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Authentication service failure" },
      { status: 500 }
    );
  }
}
