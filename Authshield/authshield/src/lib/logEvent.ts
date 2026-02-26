import { connectDB } from "@/lib/mongodb";
import Log from "@/models/Log";

export interface LogEntry {
  timestamp: string;
  user: string;
  ip: string;
  event_type: string;
  status: string;
  raw_message: string;
}

/**
 * Reusable utility to create a structured security log in MongoDB.
 */
export async function logEvent(entry: Omit<LogEntry, "timestamp">): Promise<void> {
  try {
    await connectDB();
    await Log.create({
      ...entry,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    // Never let logging failures crash the request
    console.error("[logEvent] Failed to write log:", err);
  }
}
