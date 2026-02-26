import { connectDB } from "@/lib/mongodb";
import Log from "@/models/Log";

const BRUTE_FORCE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_FAILED_ATTEMPTS = 3;

/**
 * Check whether the given user or IP has exceeded the failed-login
 * threshold within the brute-force window.  If so, log an alert and
 * return true.
 */
export async function checkBruteForce(
  user: string,
  ip: string
): Promise<boolean> {
  await connectDB();

  const windowStart = new Date(Date.now() - BRUTE_FORCE_WINDOW_MS).toISOString();

  const failedAttempts = await Log.countDocuments({
    event_type: "LOGIN_FAILED",
    $or: [{ user }, { ip }],
    timestamp: { $gte: windowStart },
  });

  return failedAttempts >= MAX_FAILED_ATTEMPTS;
}
