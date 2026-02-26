"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Something went wrong");
        return;
      }

      setSent(true);
    } catch {
      setError("Network error — please try again");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white px-4">
      <div className="w-full max-w-md border border-gray-800 rounded-2xl p-8 space-y-6">
        <h1 className="text-3xl font-bold text-center">
          🔑 <span className="text-emerald-400">Reset Password</span>
        </h1>

        {sent ? (
          <div className="text-center space-y-4">
            <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-lg p-4 text-emerald-400 text-sm">
              If that email exists, a password-reset link has been sent.
            </div>
            <Link
              href="/login"
              className="inline-block text-emerald-400 hover:underline text-sm"
            >
              ← Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/40 rounded-lg p-3 text-red-400 text-sm text-center">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm text-gray-400">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 focus:outline-none focus:border-emerald-500 transition"
                placeholder="you@example.com"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-lg font-medium transition"
            >
              {loading ? "Sending…" : "Send Reset Link"}
            </button>

            <p className="text-center text-sm text-gray-500">
              <Link
                href="/login"
                className="text-emerald-400 hover:underline"
              >
                ← Back to login
              </Link>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
