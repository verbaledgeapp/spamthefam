"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const res = await signIn.email({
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
                Welcome back
              </h1>
              <p className="text-sm" style={{ color: "#64748b" }}>
                Sign in to your account to continue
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
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-sm font-500"
                    style={{ color: "#334155" }}
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-500 transition-colors hover:opacity-80"
                    style={{ color: "#0d9488" }}
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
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
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="3"
                        opacity="0.25"
                      />
                      <path
                        d="M12 2a10 10 0 0 1 10 10"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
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

            {/* Google sign in */}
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
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path
                  d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
                  fill="#4285F4"
                />
                <path
                  d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
                  fill="#34A853"
                />
                <path
                  d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.997 8.997 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332Z"
                  fill="#FBBC05"
                />
                <path
                  d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.166 6.656 3.58 9 3.58Z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </button>
          </div>

          {/* Sign up link */}
          <p className="text-center mt-6 text-sm" style={{ color: "#64748b" }}>
            Don&apos;t have an account?{" "}
            <Link
              href="/sign-up"
              className="font-600 transition-colors hover:opacity-80"
              style={{ color: "#0d9488" }}
            >
              Sign up free
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
