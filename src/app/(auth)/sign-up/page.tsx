"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signUp, signIn } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const res = await signUp.email({
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    });

    setLoading(false);

    if (res.error) {
      setError(res.error.message || "Something went wrong.");
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <>
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=IBM+Plex+Sans:wght@400;500;600&display=swap");
      `}</style>

      <main
        className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden"
        style={{
          background: "#FAFBFD",
          fontFamily: "'IBM Plex Sans', sans-serif",
        }}
      >
        {/* Background accents */}
        <div
          className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-[0.05]"
          style={{ background: "#0d9488", filter: "blur(120px)" }}
        />
        <div
          className="absolute -bottom-32 -left-32 w-[350px] h-[350px] rounded-full opacity-[0.04]"
          style={{ background: "#f97316", filter: "blur(100px)" }}
        />

        <div className="w-full max-w-[420px] relative">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center justify-center gap-2.5 mb-10"
          >
            <span className="text-2xl">🎣</span>
            <span
              className="text-xl font-800 tracking-tight"
              style={{ fontFamily: "'Sora', sans-serif", color: "#0f172a" }}
            >
              SpamTheFam
            </span>
          </Link>

          {/* Card */}
          <div
            className="rounded-2xl p-8"
            style={{
              background: "#fff",
              border: "1px solid #e2e8f0",
              boxShadow:
                "0 8px 32px rgba(15, 23, 42, 0.04), 0 2px 8px rgba(15, 23, 42, 0.02)",
            }}
          >
            <div className="text-center mb-8">
              <h1
                className="text-2xl font-700 tracking-tight mb-1.5"
                style={{ fontFamily: "'Sora', sans-serif", color: "#0f172a" }}
              >
                Create your account
              </h1>
              <p className="text-sm" style={{ color: "#64748b" }}>
                Start protecting your family from phishing
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                className="rounded-xl px-4 py-3 mb-6 text-sm font-500 flex items-center gap-2"
                style={{
                  background: "#fef2f2",
                  color: "#ef4444",
                  border: "1px solid #fecaca",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle
                    cx="8"
                    cy="8"
                    r="7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M8 5v3.5M8 10.5v.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-500 mb-1.5"
                  style={{ color: "#334155" }}
                >
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  placeholder="Jane Doe"
                  required
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                  style={{
                    background: "#f8fafc",
                    border: "1.5px solid #e2e8f0",
                    color: "#0f172a",
                  }}
                  onFocus={(e) =>
                    (e.currentTarget.style.borderColor = "#0d9488")
                  }
                  onBlur={(e) =>
                    (e.currentTarget.style.borderColor = "#e2e8f0")
                  }
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-500 mb-1.5"
                  style={{ color: "#334155" }}
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                  style={{
                    background: "#f8fafc",
                    border: "1.5px solid #e2e8f0",
                    color: "#0f172a",
                  }}
                  onFocus={(e) =>
                    (e.currentTarget.style.borderColor = "#0d9488")
                  }
                  onBlur={(e) =>
                    (e.currentTarget.style.borderColor = "#e2e8f0")
                  }
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-500 mb-1.5"
                  style={{ color: "#334155" }}
                >
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  required
                  minLength={8}
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                  style={{
                    background: "#f8fafc",
                    border: "1.5px solid #e2e8f0",
                    color: "#0f172a",
                  }}
                  onFocus={(e) =>
                    (e.currentTarget.style.borderColor = "#0d9488")
                  }
                  onBlur={(e) =>
                    (e.currentTarget.style.borderColor = "#e2e8f0")
                  }
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full text-sm font-600 py-3 rounded-xl cursor-pointer transition-all hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: "#0d9488",
                  color: "#fff",
                  boxShadow: "0 2px 10px rgba(13, 148, 136, 0.25)",
                }}
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px" style={{ background: "#e2e8f0" }} />
              <span className="text-xs font-500" style={{ color: "#94a3b8" }}>
                or
              </span>
              <div className="flex-1 h-px" style={{ background: "#e2e8f0" }} />
            </div>

            {/* Google sign up */}
            <button
              type="button"
              onClick={() =>
                signIn.social({ provider: "google", callbackURL: "/dashboard" })
              }
              className="w-full flex items-center justify-center gap-2.5 text-sm font-500 py-3 rounded-xl cursor-pointer transition-all hover:bg-slate-50"
              style={{
                border: "1.5px solid #e2e8f0",
                color: "#334155",
                background: "#fff",
              }}
            >
              Continue with Google
            </button>
          </div>

          {/* Sign in link */}
          <p className="text-center mt-6 text-sm" style={{ color: "#64748b" }}>
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-600 transition-colors hover:opacity-80"
              style={{ color: "#0d9488" }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
