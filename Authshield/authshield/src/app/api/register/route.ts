import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { hashPassword } from "@/lib/auth";
import { logEvent } from "@/lib/logEvent";
import { getIp } from "@/lib/getIp";

export async function POST(req: NextRequest) {
  const ip = getIp(req);

  try {
    const { email, password, role } = await req.json();

    if (!email || !password) {
      await logEvent({
        user: email ?? "unknown",
        ip,
        event_type: "REGISTER_FAILED",
        status: "FAILURE",
        raw_message: "Missing email or password",
      });
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      await logEvent({
        user: email,
        ip,
        event_type: "REGISTER_FAILED",
        status: "FAILURE",
        raw_message: "Password must be at least 8 characters",
      });
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      await logEvent({
        user: email,
        ip,
        event_type: "REGISTER_FAILED",
        status: "FAILURE",
        raw_message: `Registration failed — email already exists: ${email}`,
      });
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role === "admin" ? "admin" : "user",
    });

    await logEvent({
      user: user.email,
      ip,
      event_type: "REGISTER_SUCCESS",
      status: "SUCCESS",
      raw_message: `User registered successfully: ${user.email} (role: ${user.role})`,
    });

    return NextResponse.json(
      { message: "User registered successfully", userId: user._id },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    await logEvent({
      user: "unknown",
      ip,
      event_type: "REGISTER_FAILED",
      status: "ERROR",
      raw_message: `Registration error: ${message}`,
    });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
