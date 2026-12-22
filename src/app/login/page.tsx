"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Lock,
  Play,
} from "lucide-react";
import { StudioFooter } from "@/components/StudioShell";
import { CHANNEL_PRESETS } from "@/lib/presets";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [googleOAuthReady, setGoogleOAuthReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetch("/api/me"), fetch("/api/health")])
      .then(async ([meRes, hRes]) => {
        const me = (await meRes.json()) as { creator?: unknown };
        const health = (await hRes.json()) as { googleOAuthConfigured?: boolean };
        if (me?.creator) {
          router.replace("/");
          return;
        }
        setGoogleOAuthReady(Boolean(health?.googleOAuthConfigured));
      })
      .finally(() => setCheckingSession(false));
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }
      router.replace(mode === "register" ? "/wizard?step=2" : "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-sm text-zinc-400">
        Loading AutoShorts Studio...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141413]">
      {/* Fixed Solid Black Top Navigation (TCS-inspired) */}
      <header className="sticky top-0 z-50 h-[68px] bg-black text-white border-b border-white/10">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 lg:px-14">
          <div className="flex items-center gap-3">
            <span className="text-[22px] font-extrabold tracking-tight lowercase text-white">
              autoshorts
            </span>
            <span className="hidden sm:inline-block border-l border-white/30 pl-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-300 leading-[1.25]">
              Creator
              <br />
              Automation
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs text-zinc-300">
            <a href="#formats" className="hidden sm:inline hover:text-white transition">
              Formats
            </a>
            <a href="#architecture" className="hidden sm:inline hover:text-white transition">
              Architecture
            </a>
            <span className="inline-flex items-center gap-1.5 text-zinc-400">
              <Globe className="h-3.5 w-3.5" />
              Global (IST/UTC)
            </span>
          </div>
        </div>
      </header>

      {/* Band 1: Midnight Cobalt Hero + Login Gate */}
      <section
        className="relative overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(circle at 18% 22%, rgba(38, 106, 202, 0.36), transparent 46%), linear-gradient(135deg, #021530 0%, #052654 55%, #093b78 100%)",
        }}
      >
        {/* Subtle TCS-style architectural grid lines */}
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
        {/* Warm Gold Hairline Wave Accent */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4A13E]/70 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-6 lg:px-14 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Pitch */}
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D4A13E]">
              CREATOR SIGN-IN PORTAL
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight leading-[1.08] text-white">
              Enterprise-grade YouTube Shorts automation.
            </h1>
            <p className="text-[15px] sm:text-base text-slate-200/90 leading-relaxed max-w-xl">
              Sign in with your creator credentials to connect your YouTube account, add
              your free Google Gemini key, and publish daily 9:16 Shorts automatically.
            </p>

            <div className="flex flex-wrap gap-6 pt-2 text-xs text-slate-200">
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-[#D4A13E]" />
                4 Proven Channel Formats
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-[#D4A13E]" />
                Your Own YouTube &amp; Gemini Keys
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-[#D4A13E]" />
                Zero Monthly Hosting Cost
              </span>
            </div>

            <div className="pt-2">
              <a
                href="#formats"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#266ACA] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1E58B0] transition shadow-lg shadow-black/25"
              >
                Explore formats
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Right Crisp White Login Gate Card */}
          <div className="lg:col-span-5">
            <div className="rounded-lg bg-white text-[#141413] p-7 sm:p-8 shadow-2xl border border-white/20">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#141413]">
                    {mode === "login" ? "Sign in to enter" : "Create creator account"}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#575652]">
                    {mode === "login"
                      ? "Enter your email and password to open your studio."
                      : "Register your credentials to start automating Shorts."}
                  </p>
                </div>
                <Lock className="h-4 w-4 text-[#266ACA] shrink-0" />
              </div>

              <div className="grid grid-cols-2 rounded bg-[#F4F5FA] p-1 mb-5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                  }}
                  className={`rounded py-2 transition ${
                    mode === "login"
                      ? "bg-white text-[#141413] shadow-xs"
                      : "text-[#575652] hover:text-[#141413]"
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError(null);
                  }}
                  className={`rounded py-2 transition ${
                    mode === "register"
                      ? "bg-white text-[#141413] shadow-xs"
                      : "text-[#575652] hover:text-[#141413]"
                  }`}
                >
                  Create account
                </button>
              </div>

              {error && (
                <div className="mb-4 rounded border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "register" && (
                  <div>
                    <label className="block text-xs font-semibold text-[#282B2E] mb-1">
                      Full name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Harshit Gupta"
                      className="w-full rounded border border-[#D4D7E0] bg-white px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#266ACA] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#282B2E] mb-1">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="creator@example.com"
                    className="w-full rounded border border-[#D4D7E0] bg-white px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#266ACA] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#282B2E] mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === "register" ? "Minimum 6 characters" : "Enter password"
                      }
                      className="w-full rounded border border-[#D4D7E0] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#141413] focus:border-[#266ACA] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6D68] hover:text-[#141413]"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#266ACA] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E58B0] disabled:opacity-50 transition"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {mode === "login" ? "Sign in to Studio" : "Create Account & Enter"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {googleOAuthReady && (
                <>
                  <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#6E6D68]">
                    <div className="h-px flex-1 bg-[#E5E6EC]" />
                    or
                    <div className="h-px flex-1 bg-[#E5E6EC]" />
                  </div>
                  <a
                    href="/api/auth/google"
                    className="w-full inline-flex items-center justify-center rounded-full border border-[#D4D7E0] bg-[#F4F5FA] px-4 py-2.5 text-xs font-semibold text-[#141413] hover:bg-[#E9ECF4] transition"
                  >
                    Continue with Google &amp; YouTube
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Pure White — What's Inside / Live Formats */}
      <section id="formats" className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-14">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#266ACA]">
              WHAT&apos;S INSIDE
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#141413]">
              Ready-to-deploy channel templates
            </h2>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {CHANNEL_PRESETS.map((preset) => (
              <div key={preset.id} className="flex flex-col justify-between">
                <div>
                  <div
                    className="h-36 w-full mb-4 p-4 flex flex-col justify-between text-white"
                    style={{
                      background:
                        preset.id === "tech_hindi"
                          ? "linear-gradient(135deg, #021530, #0c3d7a)"
                          : preset.id === "hindi_kids"
                          ? "linear-gradient(135deg, #1d4ed8, #0ea5e9)"
                          : preset.id === "hindi_mythology"
                          ? "linear-gradient(135deg, #3b1c0a, #854d0e)"
                          : "linear-gradient(135deg, #1e1b4b, #4c1d95)",
                    }}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">
                      {preset.badge}
                    </span>
                    <span className="font-mono text-[11px] text-white/90">
                      Voice: {preset.tts_voice}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#141413]">
                    {preset.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#575652] leading-relaxed">
                    {preset.tagline}
                  </p>
                </div>

                <a
                  href={preset.sampleShortUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 pt-3 border-t border-[#E5E6EC] inline-flex items-center justify-between text-xs font-semibold text-[#141413] hover:text-[#266ACA] transition"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Play className="h-3 w-3 text-[#266ACA] fill-current" />
                    Watch sample Short
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: Pure Black — Cutting Edge Solutions 3-Column Strip */}
      <section id="architecture" className="bg-black text-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-14">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4873B8]">
              AUTOMATION ARCHITECTURE
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-white">
              Three steps from sign-in to daily uploads
            </h2>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {[
              {
                num: "01",
                title: "Channel Identity & OAuth",
                desc: "Link your YouTube account directly inside the portal with encrypted token storage.",
              },
              {
                num: "02",
                title: "Script, Voice & 9:16 Video",
                desc: "Your free Gemini key generates scripts, Hindi/English voices, stickman overlays & FFmpeg MP4s.",
              },
              {
                num: "03",
                title: "Unattended Daily Publishing",
                desc: "Set your IST/local time slots once and monitor every uploaded Short from one dashboard.",
              },
            ].map((card) => (
              <div key={card.num} className="bg-[#282B2E] flex flex-col justify-between p-7">
                <div>
                  <span className="font-mono text-xs font-semibold text-[#D4A13E]">
                    STEP {card.num}
                  </span>
                  <h3 className="font-display mt-3 text-xl font-bold text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-zinc-300 leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    aria-label={card.title}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#266ACA] text-white hover:bg-[#1E58B0] transition"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <StudioFooter />
    </div>
  );
}
