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
      raw_message: "Dashboard access attempt without token",
    });
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const decoded = verifyToken(token);

    return NextResponse.json({
      message: "Welcome to the dashboard",
      user: { email: decoded.email, role: decoded.role },
    });
  } catch {
    await logEvent({
      user: "unknown",
      ip,
      event_type: "INVALID_TOKEN",
      status: "FAILURE",
      raw_message: "Dashboard access with invalid/expired token",
    });
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
  }
}
