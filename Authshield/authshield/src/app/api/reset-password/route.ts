import { NextRequest, NextResponse } from "next/server";
import { logEvent } from "@/lib/logEvent";
import { getIp } from "@/lib/getIp";

/**
 * POST /api/reset-password
 * Simulates a password-reset flow (no real email sent).
 */
export async function POST(req: NextRequest) {
  const ip = getIp(req);

  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Simulate sending a password-reset email
    await logEvent({
      user: email,
      ip,
      event_type: "PASSWORD_RESET",
      status: "SUCCESS",
      raw_message: `Password reset requested for: ${email}`,
    });

    return NextResponse.json({
      message:
        "If that email exists in our system, a password-reset link has been sent.",
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
