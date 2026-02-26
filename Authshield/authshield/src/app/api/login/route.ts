import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { comparePassword, signToken } from "@/lib/auth";
import { logEvent } from "@/lib/logEvent";
import { getIp } from "@/lib/getIp";
import { checkBruteForce } from "@/lib/bruteForce";

export async function POST(req: NextRequest) {
  const ip = getIp(req);

  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      await logEvent({
        user: email ?? "unknown",
        ip,
        event_type: "LOGIN_FAILED",
        status: "FAILURE",
        raw_message: "Missing email or password",
      });
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // ── Brute-force check BEFORE auth ──────────────────────────────
    const isBrute = await checkBruteForce(email, ip);
    if (isBrute) {
      await logEvent({
        user: email,
        ip,
        event_type: "BRUTE_FORCE_ATTEMPT",
        status: "ALERT",
        raw_message: `Brute-force threshold exceeded for user: ${email}, IP: ${ip}`,
      });
      return NextResponse.json(
        { error: "Too many failed login attempts. Please try again later." },
        { status: 429 }
      );
    }

    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      await logEvent({
        user: email,
        ip,
        event_type: "LOGIN_FAILED",
        status: "FAILURE",
        raw_message: `Login failed — user not found: ${email}`,
      });
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      await logEvent({
        user: email,
        ip,
        event_type: "LOGIN_FAILED",
        status: "FAILURE",
        raw_message: `Login failed — wrong password for: ${email}`,
      });
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // ── Success ────────────────────────────────────────────────────
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    await logEvent({
      user: user.email,
      ip,
      event_type: "LOGIN_SUCCESS",
      status: "SUCCESS",
      raw_message: `User logged in: ${user.email}`,
    });

    const response = NextResponse.json({
      message: "Login successful",
      user: { email: user.email, role: user.role },
    });

    // Set HTTP-only cookie
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60, // 1 hour
      path: "/",
    });

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    await logEvent({
      user: "unknown",
      ip,
      event_type: "LOGIN_FAILED",
      status: "ERROR",
      raw_message: `Login error: ${message}`,
    });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
