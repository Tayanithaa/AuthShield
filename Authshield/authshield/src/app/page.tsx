import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] text-white px-4">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold tracking-tight mb-4">
          🛡️ Auth<span className="text-emerald-400">Shield</span>
        </h1>
        <p className="text-lg text-gray-400 mb-8">
          A security-log generation platform for multi-agent cybersecurity
          systems. Every action is tracked, every threat is logged.
        </p>

        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/login"
            className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-medium transition"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="px-6 py-3 rounded-lg border border-gray-600 hover:border-emerald-400 font-medium transition"
          >
            Register
          </Link>
        </div>
      </div>

      {/* ── Feature cards ────────────────────────────────────── */}
      <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl w-full">
        {[
          {
            title: "JWT Auth",
            desc: "Secure HTTP-only cookie-based authentication with token rotation.",
          },
          {
            title: "Security Logs",
            desc: "Every action generates a structured log stored in MongoDB.",
          },
          {
            title: "Brute-Force Detection",
            desc: "Automatic alerts after repeated failed login attempts.",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="border border-gray-800 rounded-xl p-6 hover:border-emerald-600 transition"
          >
            <h3 className="text-lg font-semibold mb-2 text-emerald-400">
              {f.title}
            </h3>
            <p className="text-sm text-gray-400">{f.desc}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
