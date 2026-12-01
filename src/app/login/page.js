"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import PylonBrandMark from "@/components/core/PylonBrandMark";

function LoginFormInner() {
  const { user, loading, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await login(email.trim(), password);
    setSubmitting(false);

    if (res.success) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setError(res.error || "Sign in failed.");
    }
  }

  return (
    <main className="min-h-screen bg-[#121417] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <PylonBrandMark variant="light" href="/" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Public Site
          </Link>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white p-7 sm:p-9 shadow-2xl">
          <div className="flex items-center gap-2.5 text-[#DB2A27]">
            <Lock className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">
              Secured Admin Portal
            </span>
          </div>

          <h1 className="mt-2 font-display text-2xl font-bold text-[#121417]">
            Sign in to Pylon CMS
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            HttpOnly encrypted cookie session · Role-based access control
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[#121417]">
                Admin Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@company.com"
                className="w-full rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] px-3.5 py-2.5 text-sm text-[#121417] focus:border-[#DB2A27] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DB2A27]/15"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-[#121417]">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[#E2E4E8] bg-[#F6F7F8] px-3.5 py-2.5 pr-10 text-sm text-[#121417] focus:border-[#DB2A27] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DB2A27]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#DB2A27] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91E1C] disabled:opacity-60 transition"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <AuthProvider>
      <LoginFormInner />
    </AuthProvider>
  );
}
