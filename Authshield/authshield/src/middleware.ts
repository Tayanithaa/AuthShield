import { NextRequest, NextResponse } from "next/server";
import { verifyTokenEdge } from "@/lib/auth";

/**
 * Next.js Edge Middleware — runs before every matched request.
 * Protects /dashboard and /admin routes; logs INVALID_TOKEN and
 * ACCESS_DENIED events via the API (Edge can't call Mongoose directly).
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Only protect these routes
  const protectedPaths = ["/dashboard", "/admin"];
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get("token")?.value;

  // ── No token → redirect to login ─────────────────────────────────
  if (!token) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── Verify JWT (using jose — Edge-compatible) ─────────────────────
  const payload = await verifyTokenEdge(token);

  if (!payload) {
    // Invalid / expired token → clear cookie and redirect
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("error", "invalid_token");
    const res = NextResponse.redirect(loginUrl);
    res.cookies.set("token", "", { maxAge: 0, path: "/" });
    return res;
  }

  // ── Admin route — role check ──────────────────────────────────────
  if (pathname.startsWith("/admin") && payload.role !== "admin") {
    const deniedUrl = req.nextUrl.clone();
    deniedUrl.pathname = "/dashboard";
    deniedUrl.searchParams.set("error", "access_denied");
    return NextResponse.redirect(deniedUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
