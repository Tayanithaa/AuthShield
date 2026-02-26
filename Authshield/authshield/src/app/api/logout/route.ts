import { NextRequest, NextResponse } from "next/server";
import { logEvent } from "@/lib/logEvent";
import { getIp } from "@/lib/getIp";
import { verifyToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const ip = getIp(req);
  let user = "unknown";

  try {
    const token = req.cookies.get("token")?.value;
    if (token) {
      const decoded = verifyToken(token);
      user = decoded.email;
    }
  } catch {
    // Token may be expired / invalid — that's fine for logout
  }

  await logEvent({
    user,
    ip,
    event_type: "LOGOUT",
    status: "SUCCESS",
    raw_message: `User logged out: ${user}`,
  });

  const response = NextResponse.json({ message: "Logged out successfully" });

  // Clear the auth cookie
  response.cookies.set("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });

  return response;
}
