"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Pause,
  Play,
  Plus,
  Settings2,
  Trash2,
} from "lucide-react";
import { StudioShell } from "@/components/StudioShell";
import { TTS_VOICES, getPresetById } from "@/lib/presets";

interface CreatorInfo {
  id: string;
  email: string;
  name: string;
  hasGeminiKey: boolean;
  geminiKeyMask: string | null;
  hasInstagram: boolean;
}

interface ChannelItem {
  id: string;
  preset_id: string;
  display_name: string;
  youtube_channel_title: string | null;
  hasYoutubeToken: boolean;
  tts_voice: string;
  enable_stickman: boolean;
  schedule_enabled: boolean;
  schedule_times_utc: string[];
  topic_queue: string[];
}

interface JobItem {
  id: string;
  channel_id: string;
  status: "queued" | "running" | "completed" | "failed";
  topic: string | null;
  youtube_url: string | null;
  error_message: string | null;
  created_at: string;
}

interface HealthInfo {
  storage: string;
  googleOAuthConfigured: boolean;
  workerConfigured: boolean;
}

function utcSlotsToLocalLabel(slots: string[]): string {
  if (!slots || slots.length === 0) return "No schedule";
  return slots
    .map((slot) => {
      const [h, m] = slot.split(":").map((n) => parseInt(n, 10));
      if (Number.isNaN(h) || Number.isNaN(m)) return slot;
      const d = new Date();
      d.setUTCHours(h, m, 0, 0);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    })
    .join(" & ");
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [creator, setCreator] = useState<CreatorInfo | null>(null);
  const [channels, setChannels] = useState<ChannelItem[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);

  const [runningChannelId, setRunningChannelId] = useState<string | null>(null);
  const [customTopics, setCustomTopics] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTokenDraft, setEditTokenDraft] = useState("");
  const [editQueueDraft, setEditQueueDraft] = useState("");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [hRes, mRes] = await Promise.all([fetch("/api/health"), fetch("/api/me")]);
      const hData = (await hRes.json()) as HealthInfo;
      const mData = (await mRes.json()) as { creator: CreatorInfo | null };

      if (!mData.creator) {
        router.replace("/login");
        return;
      }

      setHealth(hData);
      setCreator(mData.creator);

      const [cRes, jRes] = await Promise.all([fetch("/api/channels"), fetch("/api/jobs")]);
      if (cRes.ok) {
        const cData = (await cRes.json()) as { channels: ChannelItem[] };
        setChannels(cData.channels);
      }
      if (jRes.ok) {
        const jData = (await jRes.json()) as { jobs: JobItem[] };
        setJobs(jData.jobs);
      }
    } catch {
      setToast({ type: "err", text: "Could not refresh studio status. Please retry." });
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const hasActive = jobs.some((j) => j.status === "queued" || j.status === "running");
    if (!hasActive) return;
    const id = setInterval(() => {
      loadData();
    }, 5000);
    return () => clearInterval(id);
  }, [jobs, loadData]);

  async function handleRunNow(channelId: string) {
    setRunningChannelId(channelId);
    setToast(null);
    try {
      const res = await fetch(`/api/channels/${channelId}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: customTopics[channelId] || undefined }),
      });
      const data = (await res.json()) as {
        error?: string;
        dispatched?: boolean;
        note?: string;
      };
      if (!res.ok) throw new Error(data.error || "Could not start job");
      setCustomTopics((prev) => ({ ...prev, [channelId]: "" }));
      setToast({
        type: data.dispatched ? "ok" : "err",
        text: data.note || "Job queued.",
      });
      await loadData();
    } catch (err) {
      setToast({ type: "err", text: err instanceof Error ? err.message : "Run failed" });
    } finally {
      setRunningChannelId(null);
    }
  }

  async function toggleSchedule(ch: ChannelItem) {
    const res = await fetch(`/api/channels/${ch.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schedule_enabled: !ch.schedule_enabled }),
    });
    if (res.ok) await loadData();
  }

  async function saveChannelEdits(ch: ChannelItem) {
    setToast(null);
    const topics = editQueueDraft
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch(`/api/channels/${ch.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tts_voice: ch.tts_voice,
        enable_stickman: ch.enable_stickman,
        topic_queue: topics,
        youtubeTokenJson: editTokenDraft.trim() || undefined,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setToast({ type: "err", text: data.error || "Failed to save" });
      return;
    }
    setEditingId(null);
    setEditTokenDraft("");
    setToast({ type: "ok", text: "Channel settings saved." });
    await loadData();
  }

  async function removeChannel(id: string) {
    await fetch(`/api/channels/${id}`, { method: "DELETE" });
    await loadData();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-sm text-[#575652] gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-[#266ACA]" />
        Loading your channels...
      </div>
    );
  }

  return (
    <StudioShell creatorName={creator?.name} creatorEmail={creator?.email}>
      {/* Band 1: Deep Navy Header Banner */}
      <section
        className="text-white py-10 lg:py-12"
        style={{
          background: "linear-gradient(135deg, #021530 0%, #072B5E 100%)",
        }}
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4A13E]">
              AUTOMATION OPERATIONS
            </p>
            <h1 className="font-display mt-2 text-3xl sm:text-4xl font-semibold">
              Channels &amp; Scheduled Runs
            </h1>
          </div>

          <Link
            href="/wizard?step=3"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#266ACA] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1E58B0] transition"
          >
            <Plus className="h-4 w-4" />
            Add Channel
          </Link>
        </div>
      </section>

      {/* Band 2: Black Status Telemetry Strip (#282B2E cards) */}
      <section className="bg-black text-white py-6 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-6 lg:px-14 grid gap-4 sm:grid-cols-3">
          <div className="bg-[#282B2E] px-5 py-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                Gemini AI Key
              </div>
              <div className="mt-1 text-xs font-semibold font-mono text-white">
                {creator?.hasGeminiKey ? creator.geminiKeyMask : "Not configured"}
              </div>
            </div>
            {creator?.hasGeminiKey ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <Link
                href="/wizard?step=2"
                className="text-xs font-semibold text-[#D4A13E] hover:underline"
              >
                Add key →
              </Link>
            )}
          </div>

          <div className="bg-[#282B2E] px-5 py-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                Render Worker
              </div>
              <div className="mt-1 text-xs font-semibold text-white">
                {health?.workerConfigured ? "GitHub Actions Ready" : "Local Queue Mode"}
              </div>
            </div>
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                health?.workerConfigured ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
          </div>

          <div className="bg-[#282B2E] px-5 py-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                Database Storage
              </div>
              <div className="mt-1 text-xs font-semibold text-white">
                {health?.storage === "supabase" ? "Supabase Postgres" : "Local Dev Store"}
              </div>
            </div>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
        </div>
      </section>

      {/* Band 3: Pure White Connected Channels */}
      <section className="bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-14 space-y-6">
          {toast && (
            <div
              className={`border px-4 py-3 text-xs font-medium ${
                toast.type === "ok"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-amber-300 bg-amber-50 text-amber-900"
              }`}
            >
              {toast.text}
            </div>
          )}

          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#141413]">
              Connected Channels ({channels.length})
            </h2>
          </div>

          {channels.length === 0 ? (
            <div className="border border-dashed border-[#D4D7E0] bg-[#F4F5FA] p-12 text-center">
              <p className="text-base font-bold text-[#141413]">No channels configured yet</p>
              <p className="mt-1 text-xs text-[#575652]">
                Add your first channel preset, pick your voice, and schedule automated daily Shorts.
              </p>
              <Link
                href="/wizard?step=3"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#266ACA] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Add First Channel <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {channels.map((ch) => {
                const preset = getPresetById(ch.preset_id);
                const isEditing = editingId === ch.id;
                return (
                  <div
                    key={ch.id}
                    className="border border-[#E2E4EC] bg-white p-6 space-y-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="bg-[#EEF2FA] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#266ACA]">
                            {preset.badge}
                          </span>
                          {ch.hasYoutubeToken ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                              YouTube linked
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold text-amber-700">
                              YouTube token missing
                            </span>
                          )}
                        </div>
                        <h3 className="font-display mt-2 text-lg font-bold text-[#141413]">
                          {ch.display_name}
                        </h3>
                        <p className="text-xs text-[#575652]">
                          Voice: {ch.tts_voice} · Stickman: {ch.enable_stickman ? "On" : "Off"} ·{" "}
                          {ch.topic_queue?.length || 0} queued
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSchedule(ch)}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          ch.schedule_enabled
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                            : "border-[#D4D7E0] bg-[#F4F5FA] text-[#575652]"
                        }`}
                      >
                        {ch.schedule_enabled ? (
                          <>
                            <Play className="h-3 w-3 fill-current" /> Active
                          </>
                        ) : (
                          <>
                            <Pause className="h-3 w-3" /> Paused
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 bg-[#F4F5FA] px-3.5 py-2.5 text-xs text-[#3D3C38]">
                      <Clock className="h-3.5 w-3.5 text-[#266ACA] shrink-0" />
                      <span>Daily posts: {utcSlotsToLocalLabel(ch.schedule_times_utc)}</span>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customTopics[ch.id] || ""}
                        onChange={(e) =>
                          setCustomTopics((p) => ({ ...p, [ch.id]: e.target.value }))
                        }
                        placeholder="Optional topic for this video..."
                        className="flex-1 rounded border border-[#D4D7E0] bg-white px-3 py-2 text-xs text-[#141413] focus:border-[#266ACA] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={runningChannelId === ch.id}
                        onClick={() => handleRunNow(ch.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#266ACA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E58B0] disabled:opacity-50 shrink-0"
                      >
                        {runningChannelId === ch.id && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        Post Now
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#EAECEF] text-xs">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingId(null);
                            } else {
                              setEditingId(ch.id);
                              setEditQueueDraft((ch.topic_queue || []).join("\n"));
                              setEditTokenDraft("");
                            }
                          }}
                          className="inline-flex items-center gap-1 font-medium text-[#3D3C38] hover:text-[#266ACA]"
                        >
                          <Settings2 className="h-3.5 w-3.5" />
                          {isEditing ? "Close" : "Edit settings"}
                        </button>

                        {health?.googleOAuthConfigured && (
                          <a
                            href={`/api/auth/google?channelId=${encodeURIComponent(ch.id)}`}
                            className="font-semibold text-[#266ACA] hover:underline"
                          >
                            Reconnect YouTube
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeChannel(ch.id)}
                        className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 font-medium"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>

                    {isEditing && (
                      <div className="space-y-3 border border-[#E2E4EC] bg-[#F4F5FA] p-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <select
                            value={ch.tts_voice}
                            onChange={(e) =>
                              setChannels((prev) =>
                                prev.map((x) =>
                                  x.id === ch.id ? { ...x, tts_voice: e.target.value } : x
                                )
                              )
                            }
                            className="rounded border border-[#D4D7E0] bg-white px-2.5 py-2 text-xs text-[#141413]"
                          >
                            {TTS_VOICES.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.label}
                              </option>
                            ))}
                          </select>
                          <label className="flex items-center gap-2 text-xs font-medium text-[#141413]">
                            <input
                              type="checkbox"
                              checked={ch.enable_stickman}
                              onChange={(e) =>
                                setChannels((prev) =>
                                  prev.map((x) =>
                                    x.id === ch.id
                                      ? { ...x, enable_stickman: e.target.checked }
                                      : x
                                  )
                                )
                              }
                              className="accent-[#266ACA]"
                            />
                            Stickman presenter
                          </label>
                        </div>
                        <textarea
                          rows={3}
                          value={editQueueDraft}
                          onChange={(e) => setEditQueueDraft(e.target.value)}
                          placeholder="Queued topics (1 per line)..."
                          className="w-full rounded border border-[#D4D7E0] bg-white p-2.5 text-xs text-[#141413]"
                        />
                        <textarea
                          rows={2}
                          value={editTokenDraft}
                          onChange={(e) => setEditTokenDraft(e.target.value)}
                          placeholder="Paste refreshed YouTube token JSON (leave blank to keep existing)"
                          className="w-full rounded border border-[#D4D7E0] bg-white p-2.5 text-[11px] font-mono text-[#141413]"
                        />
                        <button
                          type="button"
                          onClick={() => saveChannelEdits(ch)}
                          className="rounded-full bg-[#266ACA] px-4 py-1.5 text-xs font-semibold text-white"
                        >
                          Save changes
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Band 4: Ice-Lavender Upload Log */}
      <section className="bg-[#F4F5FA] py-12 lg:py-16 border-t border-[#E5E6EC]">
        <div className="mx-auto max-w-7xl px-6 lg:px-14 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#141413]">
            Upload Activity Log
          </h2>

          {jobs.length === 0 ? (
            <div className="border border-[#E2E4EC] bg-white p-6 text-xs text-[#575652]">
              No videos rendered yet. Use <strong>Post Now</strong> on any channel card above to run one.
            </div>
          ) : (
            <div className="border border-[#E2E4EC] bg-white divide-y divide-[#EAECEF]">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          job.status === "completed"
                            ? "bg-emerald-50 text-emerald-700"
                            : job.status === "failed"
                            ? "bg-red-50 text-red-700"
                            : "bg-[#EEF2FA] text-[#266ACA]"
                        }`}
                      >
                        {job.status}
                      </span>
                      <span className="font-semibold text-[#141413]">
                        {job.topic || "Auto-selected topic"}
                      </span>
                    </div>
                    {job.error_message && (
                      <p className="mt-1 text-xs text-red-600">{job.error_message}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-[#575652]">
                    <span>{new Date(job.created_at).toLocaleString()}</span>
                    {job.youtube_url && (
                      <a
                        href={job.youtube_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#266ACA] hover:underline"
                      >
                        Watch Short <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </StudioShell>
  );
}
