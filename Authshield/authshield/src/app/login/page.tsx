"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Login failed");
        return;
      }

      router.push("/dashboard");
    } catch {
      setError("Network error — please try again");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md border border-gray-800 rounded-2xl p-8 space-y-6"
      >
        <h1 className="text-3xl font-bold text-center">
          🛡️ <span className="text-emerald-400">Login</span>
        </h1>

        {error && (
          <div className="bg-red-500/10 border border-red-500/40 rounded-lg p-3 text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm text-gray-400">
            Email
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

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm text-gray-400">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 focus:outline-none focus:border-emerald-500 transition"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-lg font-medium transition"
        >
          {loading ? "Signing in…" : "Sign In"}
        </button>

        <div className="flex items-center justify-between text-sm text-gray-500">
          <Link href="/register" className="hover:text-emerald-400 transition">
            Create account
          </Link>
          <Link
            href="/reset-password"
            className="hover:text-emerald-400 transition"
          >
            Forgot password?
          </Link>
        </div>
      </form>
    </main>
  );
}
