import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "vodafone_super_secret_jwt_key_2026"
);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Exempt public auth endpoints and assets
  if (
    pathname === "/admin/login" ||
    pathname === "/api/admin/auth" ||
    pathname === "/api/admin/logout"
  ) {
    return NextResponse.next();
  }

  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  // 2. Retrieve HTTP-Only admin_token cookie
  const token = req.cookies.get("admin_token")?.value;

  if (!token) {
    if (isAdminApi) {
      return NextResponse.json(
        { error: "Unauthorized access. Missing token." },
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
  } catch (err) {
    if (isAdminApi) {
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
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
