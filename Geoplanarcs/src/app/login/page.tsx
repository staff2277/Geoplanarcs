"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, KeyRound, Mail, ArrowRight, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"credentials" | "reference">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referenceCode, setReferenceCode] = useState("");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload =
        mode === "credentials"
          ? { mode: "credentials", email, password }
          : { mode: "reference", referenceCode, passcode };

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        error?: string;
        redirectTo?: string;
      };

      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }

      router.push(data.redirectTo || "/portal");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <section className="min-h-[86vh] pt-32 pb-20 px-4 blueprint-grid flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-[#dfe4dc] shadow-lg space-y-6">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#e7f3eb] text-[#1f7a44] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44]">
            GEOPLANARCS ACCESS
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111814]">
            Client &amp; Admin Portal
          </h1>
          <p className="text-sm text-[#4b5750]">
            Sign in to review your custom 2D plans &amp; 3D models, or access
            the Admin Studio.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#f0f2ed] p-1 rounded-2xl border border-[#dfe4dc]">
          <button
            type="button"
            onClick={() => {
              setMode("credentials");
              setError(null);
            }}
            className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              mode === "credentials"
                ? "bg-white text-[#111814] shadow-xs"
                : "text-[#4b5750]"
            }`}
          >
            Email &amp; Password
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("reference");
              setError(null);
            }}
            className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              mode === "reference"
                ? "bg-white text-[#111814] shadow-xs"
                : "text-[#4b5750]"
            }`}
          >
            Reference Code
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "credentials" ? (
            <>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-mono-cad uppercase tracking-wider text-[#4b5750] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#4b5750] absolute left-3.5 top-3.5" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@example.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#d5dad2] bg-[#f7f6f2]/60 focus:bg-white focus:border-[#1f7a44] focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-mono-cad uppercase tracking-wider text-[#4b5750] mb-1.5"
                >
                  Password / Passcode
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#4b5750] absolute left-3.5 top-3.5" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#d5dad2] bg-[#f7f6f2]/60 focus:bg-white focus:border-[#1f7a44] focus:outline-none text-sm"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label
                  htmlFor="ref-code"
                  className="block text-xs font-mono-cad uppercase tracking-wider text-[#4b5750] mb-1.5"
                >
                  Project Reference Code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#4b5750] absolute left-3.5 top-3.5" />
                  <input
                    id="ref-code"
                    type="text"
                    required
                    value={referenceCode}
                    onChange={(e) => setReferenceCode(e.target.value)}
                    placeholder="GP-CL-2026-01"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#d5dad2] bg-[#f7f6f2]/60 focus:bg-white focus:border-[#1f7a44] focus:outline-none text-sm font-mono-cad uppercase"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ref-passcode"
                  className="block text-xs font-mono-cad uppercase tracking-wider text-[#4b5750] mb-1.5"
                >
                  Client Access Passcode
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#4b5750] absolute left-3.5 top-3.5" />
                  <input
                    id="ref-passcode"
                    type="password"
                    required
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter passcode from Geoplanarcs"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#d5dad2] bg-[#f7f6f2]/60 focus:bg-white focus:border-[#1f7a44] focus:outline-none text-sm"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#1f7a44] hover:bg-[#175e34] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            {loading ? "Signing in..." : "Continue to Studio"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#ecefe9] text-center text-xs text-[#4b5750]">
          Looking for our public interactive architectural demos?{" "}
          <Link
            href="/plans-3d"
            className="font-semibold text-[#1f7a44] hover:underline"
          >
            Open 2D &amp; 3D Showcase
          </Link>
        </div>
      </div>
    </section>
  );
}
