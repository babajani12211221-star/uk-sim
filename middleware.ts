import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "vodafone_super_secret_jwt_key_2026_prod_secure_99"
);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. If user visits /admin/login while already logged in, redirect to /admin/dashboard
  if (pathname === "/admin/login") {
    const token = req.cookies.get("admin_token")?.value;
    if (token) {
      try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        if (payload && payload.role === "admin") {
          return NextResponse.redirect(new URL("/admin/dashboard", req.url));
        }
      } catch {
        // Token expired/invalid, let them see login page
      }
    }
    return NextResponse.next();
  }

  // Exempt auth APIs
  if (pathname === "/api/admin/auth" || pathname === "/api/admin/logout") {
    return NextResponse.next();
  }

  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");
  const isProtectedOrdersRoute =
    (pathname === "/api/orders" && req.method === "GET") ||
    (pathname.startsWith("/api/orders/") && req.method !== "GET");

  if (!isAdminPage && !isAdminApi && !isProtectedOrdersRoute) {
    return NextResponse.next();
  }

  // 2. Retrieve HTTP-Only admin_token cookie
  const token = req.cookies.get("admin_token")?.value;

  if (!token) {
    if (isAdminApi || isProtectedOrdersRoute) {
      return NextResponse.json(
        { error: "Unauthorized access. Missing admin token." },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/admin/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Verify Edge JWT Signature
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);

    if (!payload || payload.role !== "admin") {
      throw new Error("Unauthorized role in token payload");
    }

    return NextResponse.next();
  } catch {
    if (isAdminApi || isProtectedOrdersRoute) {
      return NextResponse.json(
        { error: "Unauthorized access. Token expired or invalid." },
        { status: 401 }
      );
    }

    const loginUrl = new URL("/admin/login", req.url);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*", "/api/orders", "/api/orders/:path*"],
};
