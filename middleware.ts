import { NextRequest } from "next/server";
import { proxy } from "./proxy";

export async function middleware(req: NextRequest) {
  return proxy(req);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
