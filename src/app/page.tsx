"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, Play } from "lucide-react";
import { FormatSpotlight } from "@/components/FormatSpotlight";
import { StudioShell } from "@/components/StudioShell";
import { CHANNEL_PRESETS } from "@/lib/presets";

interface CreatorInfo {
  id: string;
  email: string;
  name: string;
  hasGeminiKey: boolean;
}

interface ChannelSummary {
  id: string;
  schedule_enabled: boolean;
}

interface JobSummary {
  id: string;
  status: string;
}

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [creator, setCreator] = useState<CreatorInfo | null>(null);
  const [channels, setChannels] = useState<ChannelSummary[]>([]);
  const [jobs, setJobs] = useState<JobSummary[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const mRes = await fetch("/api/me");
        const mData = (await mRes.json()) as { creator: CreatorInfo | null };
        if (!mData.creator) {
          router.replace("/login");
          return;
        }
        if (!active) return;
        setCreator(mData.creator);

        const [cRes, jRes] = await Promise.all([fetch("/api/channels"), fetch("/api/jobs")]);
        if (!active) return;
        if (cRes.ok) {
          const cData = (await cRes.json()) as { channels: ChannelSummary[] };
          setChannels(cData.channels || []);
        }
        if (jRes.ok) {
          const jData = (await jRes.json()) as { jobs: JobSummary[] };
          setJobs(jData.jobs || []);
        }
      } catch {
        // Keep current view if transient network error occurs
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading || !creator) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-sm text-[#575652] gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-[#266ACA]" />
        Loading studio...
      </div>
    );
  }

  const activeChannels = channels.filter((c) => c.schedule_enabled).length;
  const completedCount = jobs.filter((j) => j.status === "completed").length;

  return (
    <StudioShell creatorName={creator.name} creatorEmail={creator.email}>
      {/* Band 1: Deep Midnight Cobalt Hero (TCS-inspired) */}
      <section
        className="relative overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(circle at 20% 25%, rgba(38, 106, 202, 0.35), transparent 45%), linear-gradient(135deg, #021530 0%, #06285A 60%, #093B78 100%)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4A13E]/70 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-6 lg:px-14 py-14 lg:py-16">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D4A13E]">
            WORKSPACE OVERVIEW · {creator.name || creator.email.split("@")[0]}
          </p>
          <h1 className="font-display mt-3 text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1] max-w-3xl">
            Command center for your automated Shorts channels.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-200/90 max-w-2xl leading-relaxed">
            Configure YouTube accounts, verify your Gemini key, trigger test renders on
            demand, and manage daily upload schedules across every niche.
          </p>

          {/* Metrics Strip */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3 max-w-3xl">
            <div className="border-l-2 border-[#D4A13E] bg-white/10 px-4 py-3 backdrop-blur-xs">
              <div className="text-[11px] uppercase tracking-wider text-slate-300">
                Gemini Key
              </div>
              <div className="mt-1 flex items-center gap-2 text-base font-bold">
                {creator.hasGeminiKey ? (
                  <>
                    <span>Connected</span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  </>
                ) : (
                  <Link href="/wizard?step=2" className="text-[#D4A13E] underline">
                    Configure now →
                  </Link>
                )}
              </div>
            </div>

            <div className="border-l-2 border-[#266ACA] bg-white/10 px-4 py-3 backdrop-blur-xs">
              <div className="text-[11px] uppercase tracking-wider text-slate-300">
                Connected Channels
              </div>
              <div className="mt-1 text-base font-bold">
                {channels.length}{" "}
                <span className="text-xs font-normal text-slate-300">
                  ({activeChannels} active)
                </span>
              </div>
            </div>

            <div className="border-l-2 border-[#266ACA] bg-white/10 px-4 py-3 backdrop-blur-xs">
              <div className="text-[11px] uppercase tracking-wider text-slate-300">
                Published Shorts
              </div>
              <div className="mt-1 text-base font-bold">{completedCount} uploads</div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link
              href="/wizard?step=3"
              className="inline-flex items-center gap-2 rounded-full bg-[#266ACA] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1E58B0] transition"
            >
              Launch New Channel
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white hover:text-black transition"
            >
              Open Channels &amp; Runs
            </Link>
          </div>
        </div>
      </section>

      {/* Band 2: Pure White — "What's new" Style Format Cards */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-14">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#266ACA]">
                CHANNEL TEMPLATES
              </p>
              <h2 className="font-display mt-2 text-3xl font-semibold text-[#141413]">
                Start with a battle-tested video engine
              </h2>
            </div>
            <Link
              href="/wizard"
              className="text-xs font-bold uppercase tracking-wider text-[#141413] hover:text-[#266ACA] inline-flex items-center gap-1"
            >
              Open setup wizard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {CHANNEL_PRESETS.map((preset) => (
              <div key={preset.id} className="flex flex-col justify-between group">
                <div>
                  <div
                    className="h-40 w-full mb-4 p-4 flex flex-col justify-between text-white"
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
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/85">
                      {preset.badge}
                    </span>
                    <div className="flex items-center justify-between text-[11px] font-mono text-white/90">
                      <span>Voice: {preset.tts_voice}</span>
                      <a
                        href={preset.sampleShortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        <Play className="h-3 w-3 fill-current" /> Sample
                      </a>
                    </div>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#141413]">
                    {preset.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#575652] leading-relaxed">
                    {preset.tagline}
                  </p>
                </div>

                <Link
                  href={`/wizard?preset=${preset.id}&step=3`}
                  className="mt-5 pt-3 border-t border-[#E5E6EC] inline-flex items-center justify-between text-xs font-bold text-[#141413] group-hover:text-[#266ACA] transition"
                >
                  <span>Use this template</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: Pure Black — Cutting Edge Solutions 3-Column Strip */}
      <section className="bg-black text-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-14">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4873B8]">
              STUDIO CONTROLS
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-white">
              Manage every layer of your workflow
            </h2>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {[
              {
                label: "CREDENTIALS",
                title: "Gemini & Instagram Keys",
                desc: "Verify your Google AI Studio key once and optionally connect Instagram Reels cross-posting.",
                href: "/wizard?step=2",
              },
              {
                label: "OPERATIONS",
                title: "Channels & Live Runs",
                desc: "Trigger instant Shorts, pause daily schedules, edit topic queues, and inspect upload links.",
                href: "/dashboard",
              },
              {
                label: "ONBOARDING",
                title: "Attach Another Channel",
                desc: "Spin up a second, third, or fourth niche channel with its own voice and schedule.",
                href: "/wizard?step=3",
              },
            ].map((item) => (
              <div key={item.title} className="bg-[#282B2E] p-7 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4A13E]">
                    {item.label}
                  </span>
                  <h3 className="font-display mt-3 text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-zinc-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-8 flex justify-end">
                  <Link
                    href={item.href}
                    aria-label={item.title}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#266ACA] text-white hover:bg-[#1E58B0] transition"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 4: Soft Ice-Lavender Interactive Format Spotlight */}
      <FormatSpotlight />

      {/* Band 5: Deep Charcoal Pre-Footer CTA */}
      <section className="bg-[#1E2224] text-white py-16 text-center px-6">
        <div className="mx-auto max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            Ready to publish your next Short?
          </h2>
          <p className="mt-3 text-sm text-zinc-300">
            Jump straight into your channel board to trigger a render or customize your queue.
          </p>
          <div className="mt-7">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-white/50 px-7 py-3 text-sm font-semibold text-white hover:bg-white hover:text-black transition"
            >
              Open Channels &amp; Runs
            </Link>
          </div>
        </div>
      </section>
    </StudioShell>
  );
}
