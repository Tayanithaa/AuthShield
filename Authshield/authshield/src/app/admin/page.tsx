"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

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

const EVENT_TYPES = [
  "ALL",
  "REGISTER_SUCCESS",
  "REGISTER_FAILED",
  "LOGIN_SUCCESS",
  "LOGIN_FAILED",
  "BRUTE_FORCE_ATTEMPT",
  "LOGOUT",
  "PASSWORD_RESET",
  "ACCESS_DENIED",
  "ADMIN_ACCESS",
  "INVALID_TOKEN",
];

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);

  // Fetch admin data
  useEffect(() => {
    async function fetchAdmin() {
      try {
        const res = await fetch("/api/admin");
        if (res.status === 403) {
          router.push("/dashboard?error=access_denied");
          return;
        }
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
    fetchAdmin();
  }, [router]);

  // Fetch logs with optional filter
  const fetchLogs = useCallback(async () => {
    setLogsLoading(true);
    try {
      const params = new URLSearchParams({ limit: "200" });
      if (filter !== "ALL") params.set("event_type", filter);
      const res = await fetch(`/api/logs?${params}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs);
      }
    } catch {
      // silently fail
    } finally {
      setLogsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    if (user) fetchLogs();
  }, [user, filter, fetchLogs]);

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

  // ── Stats ───────────────────────────────────────────────────────
  const stats = {
    total: logs.length,
    alerts: logs.filter((l) => l.status === "ALERT").length,
    failures: logs.filter((l) => l.status === "FAILURE").length,
    successes: logs.filter((l) => l.status === "SUCCESS").length,
  };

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
          <span className="text-yellow-400 text-sm ml-2">Admin</span>
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400">{user?.email}</span>
          <button
            onClick={() => router.push("/dashboard")}
            className="text-sm px-3 py-1.5 rounded border border-gray-700 hover:border-emerald-500 transition"
          >
            Dashboard
          </button>
          <button
            onClick={handleLogout}
            className="text-sm px-3 py-1.5 rounded bg-red-600/20 text-red-400 hover:bg-red-600/30 transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* ── Stat cards ───────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Logs", value: stats.total, color: "text-white" },
            {
              label: "Alerts",
              value: stats.alerts,
              color: "text-yellow-400",
            },
            {
              label: "Failures",
              value: stats.failures,
              color: "text-red-400",
            },
            {
              label: "Successes",
              value: stats.successes,
              color: "text-emerald-400",
            },
          ].map((s) => (
            <div
              key={s.label}
              className="border border-gray-800 rounded-xl p-5 text-center"
            >
              <p className="text-xs text-gray-500 uppercase mb-1">{s.label}</p>
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Filter bar ───────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-2">
          {EVENT_TYPES.map((et) => (
            <button
              key={et}
              onClick={() => setFilter(et)}
              className={`text-xs px-3 py-1.5 rounded-full border transition ${
                filter === et
                  ? "border-emerald-500 bg-emerald-600/20 text-emerald-400"
                  : "border-gray-700 text-gray-400 hover:border-gray-500"
              }`}
            >
              {et}
            </button>
          ))}
          <button
            onClick={fetchLogs}
            disabled={logsLoading}
            className="ml-auto text-xs px-3 py-1.5 rounded border border-gray-700 hover:border-emerald-500 transition disabled:opacity-50"
          >
            {logsLoading ? "Refreshing…" : "Refresh"}
          </button>
        </div>

        {/* ── Logs table ───────────────────────────────────── */}
        <div className="border border-gray-800 rounded-xl overflow-hidden">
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
                      No logs found.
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
                      <td className="px-4 py-2.5 text-gray-400 text-xs max-w-sm truncate">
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
