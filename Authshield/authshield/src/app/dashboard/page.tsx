"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";

interface User {
  email: string;
  role: string;
}

interface LogEntry {
  _id: string;
  timestamp: string;
  user: string;
  ip: string;
  event_type: string;
  status: string;
  raw_message: string;
}

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<User | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);

  // Check for access_denied redirect
  useEffect(() => {
    if (searchParams.get("error") === "access_denied") {
      setAccessDenied(true);
    }
  }, [searchParams]);

  // Fetch user data
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/dashboard");
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setUser(data.user);
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, [router]);

  // Fetch logs
  const fetchLogs = useCallback(async () => {
    setLogsLoading(true);
    try {
      const res = await fetch("/api/logs?limit=50");
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs);
      }
    } catch {
      // silently fail
    } finally {
      setLogsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchLogs();
  }, [user, fetchLogs]);

  // Logout
  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white">
        <p className="text-gray-400 animate-pulse">Loading…</p>
      </main>
    );
  }

  const statusColor = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "text-emerald-400";
      case "FAILURE":
        return "text-red-400";
      case "ALERT":
        return "text-yellow-400";
      case "ERROR":
        return "text-orange-400";
      default:
        return "text-gray-400";
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      {/* ── Navbar ───────────────────────────────────────────── */}
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">
          🛡️ Auth<span className="text-emerald-400">Shield</span>
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400">
            {user?.email}{" "}
            <span className="text-xs uppercase px-2 py-0.5 rounded bg-emerald-600/20 text-emerald-400 ml-1">
              {user?.role}
            </span>
          </span>
          {user?.role === "admin" && (
            <button
              onClick={() => router.push("/admin")}
              className="text-sm px-3 py-1.5 rounded border border-yellow-600 text-yellow-400 hover:bg-yellow-600/10 transition"
            >
              Admin Panel
            </button>
          )}
          <button
            onClick={handleLogout}
            className="text-sm px-3 py-1.5 rounded bg-red-600/20 text-red-400 hover:bg-red-600/30 transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* ── Access-denied banner ─────────────────────────── */}
        {accessDenied && (
          <div className="bg-red-500/10 border border-red-500/40 rounded-lg p-4 text-red-400 text-sm">
            ⚠️ Access denied — you do not have admin privileges.
          </div>
        )}

        {/* ── Welcome card ─────────────────────────────────── */}
        <div className="border border-gray-800 rounded-xl p-6">
          <h2 className="text-2xl font-semibold mb-2">Dashboard</h2>
          <p className="text-gray-400">
            Welcome back, <span className="text-white">{user?.email}</span>.
            Below are the latest security logs from the platform.
          </p>
        </div>

        {/* ── Logs table ───────────────────────────────────── */}
        <div className="border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-gray-800">
            <h3 className="text-lg font-semibold">
              Security Logs{" "}
              <span className="text-sm text-gray-500">({logs.length})</span>
            </h3>
            <button
              onClick={fetchLogs}
              disabled={logsLoading}
              className="text-xs px-3 py-1.5 rounded border border-gray-700 hover:border-emerald-500 transition disabled:opacity-50"
            >
              {logsLoading ? "Refreshing…" : "Refresh"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-gray-500 bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">IP</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Message</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-gray-600"
                    >
                      No logs recorded yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr
                      key={log._id}
                      className="border-t border-gray-800/50 hover:bg-gray-900/30"
                    >
                      <td className="px-4 py-2.5 text-gray-400 whitespace-nowrap font-mono text-xs">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 text-gray-300 whitespace-nowrap">
                        {log.user}
                      </td>
                      <td className="px-4 py-2.5 text-gray-500 font-mono text-xs whitespace-nowrap">
                        {log.ip}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-gray-800 text-gray-300">
                          {log.event_type}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-2.5 font-semibold text-xs ${statusColor(
                          log.status
                        )}`}
                      >
                        {log.status}
                      </td>
                      <td className="px-4 py-2.5 text-gray-400 text-xs max-w-xs truncate">
                        {log.raw_message}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white">
          <p className="text-gray-400 animate-pulse">Loading…</p>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
