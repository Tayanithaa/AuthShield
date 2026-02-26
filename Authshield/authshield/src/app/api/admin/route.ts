import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { logEvent } from "@/lib/logEvent";
import { getIp } from "@/lib/getIp";

export async function GET(req: NextRequest) {
  const ip = getIp(req);

  const token = req.cookies.get("token")?.value;
  if (!token) {
    await logEvent({
      user: "unknown",
      ip,
      event_type: "INVALID_TOKEN",
      status: "FAILURE",
      raw_message: "Admin access attempt without token",
    });
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const decoded = verifyToken(token);

    if (decoded.role !== "admin") {
      await logEvent({
        user: decoded.email,
        ip,
        event_type: "ACCESS_DENIED",
        status: "FAILURE",
        raw_message: `Non-admin user attempted admin access: ${decoded.email} (role: ${decoded.role})`,
      });
      return NextResponse.json({ error: "Forbidden — admin only" }, { status: 403 });
    }

    await logEvent({
      user: decoded.email,
      ip,
      event_type: "ADMIN_ACCESS",
      status: "SUCCESS",
      raw_message: `Admin panel accessed by: ${decoded.email}`,
    });

    return NextResponse.json({
      message: "Welcome, Admin",
      user: { email: decoded.email, role: decoded.role },
    });
  } catch {
    await logEvent({
      user: "unknown",
      ip,
      event_type: "INVALID_TOKEN",
      status: "FAILURE",
      raw_message: "Admin access with invalid/expired token",
    });
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
  }
}
