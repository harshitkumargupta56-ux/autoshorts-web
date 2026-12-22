"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import { StudioShell } from "@/components/StudioShell";
import { CHANNEL_PRESETS, TTS_VOICES, getPresetById } from "@/lib/presets";

interface HealthInfo {
  storage: string;
  googleOAuthConfigured: boolean;
  workerConfigured: boolean;
}

interface CreatorInfo {
  id: string;
  email: string;
  name: string;
  hasGeminiKey: boolean;
  geminiKeyMask: string | null;
  hasInstagram: boolean;
  instagramUserId: string | null;
}

function localTimeToUtc(localHhMm: string): string {
  const [h, m] = localHhMm.split(":").map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return "06:00";
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

function utcTimeToLocal(utcHhMm: string): string {
  const [h, m] = utcHhMm.split(":").map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return "11:30";
  const d = new Date();
  d.setUTCHours(h, m, 0, 0);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function WizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPreset = searchParams.get("preset") || "tech_hindi";
  const initialStep = Number(searchParams.get("step") || "2");
  const urlError = searchParams.get("error");

  const [step, setStep] = useState<number>(initialStep >= 1 && initialStep <= 3 ? initialStep : 2);
  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [creator, setCreator] = useState<CreatorInfo | null>(null);

  const [geminiKey, setGeminiKey] = useState("");
  const [showIg, setShowIg] = useState(false);
  const [igUserId, setIgUserId] = useState("");
  const [igToken, setIgToken] = useState("");
  const [keyBusy, setKeyBusy] = useState(false);

  const presetObj = getPresetById(initialPreset);
  const [presetId, setPresetId] = useState(presetObj.id);
  const [displayName, setDisplayName] = useState(presetObj.title);
  const [ttsVoice, setTtsVoice] = useState(presetObj.tts_voice);
  const [enableStickman, setEnableStickman] = useState(presetObj.enable_stickman);
  const [localTime1, setLocalTime1] = useState(() =>
    utcTimeToLocal(presetObj.recommended_times_utc[0])
  );
  const [localTime2, setLocalTime2] = useState(() =>
    utcTimeToLocal(presetObj.recommended_times_utc[1] || "18:00")
  );
  const [topicQueueText, setTopicQueueText] = useState("");
  const [ytTokenJson, setYtTokenJson] = useState("");
  const [saveBusy, setSaveBusy] = useState(false);

  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    urlError ? { type: "err", text: `Google OAuth notice: ${urlError}` } : null
  );

  useEffect(() => {
    Promise.all([fetch("/api/health"), fetch("/api/me")])
      .then(async ([hRes, mRes]) => {
        const hData = (await hRes.json()) as HealthInfo;
        const mData = (await mRes.json()) as { creator: CreatorInfo | null };
        if (!mData.creator) {
          router.replace("/login");
          return;
        }
        setHealth(hData);
        setCreator(mData.creator);
        if (mData.creator.instagramUserId) setIgUserId(mData.creator.instagramUserId);
      })
      .catch(() => {
        setMessage({ type: "err", text: "Failed to load setup state. Please refresh." });
      })
      .finally(() => setLoading(false));
  }, [router]);

  function selectPreset(id: string) {
    const p = getPresetById(id);
    setPresetId(p.id);
    setDisplayName(p.title);
    setTtsVoice(p.tts_voice);
    setEnableStickman(p.enable_stickman);
    setLocalTime1(utcTimeToLocal(p.recommended_times_utc[0]));
    setLocalTime2(utcTimeToLocal(p.recommended_times_utc[1] || "18:00"));
  }

  async function handleSaveKeys(e: React.FormEvent) {
    e.preventDefault();
    setKeyBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          geminiApiKey: geminiKey.trim() || undefined,
          instagramUserId: showIg ? igUserId.trim() : undefined,
          instagramAccessToken: showIg ? igToken.trim() : undefined,
        }),
      });
      const data = (await res.json()) as { error?: string; creator?: CreatorInfo };
      if (!res.ok) throw new Error(data.error || "Could not verify key");
      if (data.creator) setCreator(data.creator);
      setGeminiKey("");
      setStep(3);
      setMessage({ type: "ok", text: "Gemini API key verified and saved." });
    } catch (err) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "Error" });
    } finally {
      setKeyBusy(false);
    }
  }

  async function handleCreateChannel(e: React.FormEvent) {
    e.preventDefault();
    setSaveBusy(true);
    setMessage(null);
    try {
      const timesUtc = [localTimeToUtc(localTime1), localTimeToUtc(localTime2)].filter(Boolean);
      const topics = topicQueueText
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await fetch("/api/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          presetId,
          displayName,
          ttsVoice,
          enableStickman,
          scheduleTimesUtc: timesUtc,
          scheduleEnabled: true,
          topicQueue: topics,
          youtubeTokenJson: ytTokenJson.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save channel");
      router.push("/dashboard");
    } catch (err) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "Error" });
    } finally {
      setSaveBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-sm text-[#575652] gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-[#266ACA]" />
        Loading setup...
      </div>
    );
  }

  return (
    <StudioShell creatorName={creator?.name} creatorEmail={creator?.email}>
      {/* Compact Navy Header */}
      <section
        className="text-white py-10"
        style={{ background: "linear-gradient(135deg, #021530 0%, #072B5E 100%)" }}
      >
        <div className="mx-auto max-w-4xl px-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4A13E]">
            CHANNEL ONBOARDING
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold">
            Connect API Keys &amp; Channel Format
          </h1>
        </div>
      </section>

      <section className="bg-[#F4F5FA] flex-1 py-10">
        <div className="mx-auto max-w-4xl px-6 space-y-6">
          {/* Stepper */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { num: 2, label: "1. Gemini & Instagram Keys", done: Boolean(creator?.hasGeminiKey) },
              { num: 3, label: "2. Format, Voice & Schedule", done: false },
            ].map((item) => (
              <button
                key={item.num}
                type="button"
                onClick={() => setStep(item.num)}
                className={`flex items-center justify-between border px-4 py-3.5 text-xs font-semibold transition ${
                  step === item.num
                    ? "border-[#266ACA] bg-white text-[#141413]"
                    : "border-[#E2E4EC] bg-white/60 text-[#575652] hover:bg-white"
                }`}
              >
                <span>{item.label}</span>
                {item.done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
              </button>
            ))}
          </div>

          {message && (
            <div
              className={`border px-4 py-3 text-xs font-medium ${
                message.type === "ok"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-red-300 bg-red-50 text-red-700"
              }`}
            >
              {message.text}
            </div>
          )}

          {step <= 2 ? (
            <form
              onSubmit={handleSaveKeys}
              className="border border-[#E2E4EC] bg-white p-7 space-y-5 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#141413]">
                    Google Gemini API Key
                  </h2>
                  <p className="text-xs text-[#575652] mt-0.5">
                    Used to generate scripts and AI voiceovers on your own free Google tier.
                  </p>
                </div>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#D4D7E0] bg-[#F4F5FA] px-4 py-1.5 text-xs font-semibold text-[#141413] hover:bg-[#E9ECF4] shrink-0"
                >
                  Get free key <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              {creator?.hasGeminiKey && (
                <div className="border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900 flex items-center justify-between">
                  <span>
                    Saved key: <span className="font-mono">{creator.geminiKeyMask}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="font-bold text-[#266ACA] hover:underline"
                  >
                    Skip to channel format →
                  </button>
                </div>
              )}

              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder={
                  creator?.hasGeminiKey ? "Leave blank to keep saved key" : "AIzaSy..."
                }
                required={!creator?.hasGeminiKey}
                className="w-full rounded border border-[#D4D7E0] bg-white px-3.5 py-2.5 text-sm font-mono text-[#141413] focus:border-[#266ACA] focus:outline-none"
              />

              <div className="border border-[#E2E4EC] bg-[#F4F5FA] p-4">
                <button
                  type="button"
                  onClick={() => setShowIg((v) => !v)}
                  className="flex w-full items-center justify-between text-xs font-semibold text-[#141413]"
                >
                  <span>Optional: Auto-post Reels to Instagram</span>
                  <span className="text-[#266ACA]">{showIg ? "Hide" : "Configure"}</span>
                </button>

                {showIg && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={igUserId}
                      onChange={(e) => setIgUserId(e.target.value)}
                      placeholder="Instagram User ID"
                      className="rounded border border-[#D4D7E0] bg-white px-3 py-2 text-xs text-[#141413]"
                    />
                    <input
                      type="password"
                      value={igToken}
                      onChange={(e) => setIgToken(e.target.value)}
                      placeholder="Instagram Access Token"
                      className="rounded border border-[#D4D7E0] bg-white px-3 py-2 text-xs text-[#141413]"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={keyBusy}
                  className="inline-flex items-center gap-2 rounded-full bg-[#266ACA] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#1E58B0] disabled:opacity-50"
                >
                  {keyBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save &amp; Continue <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={handleCreateChannel}
              className="border border-[#E2E4EC] bg-white p-7 space-y-5 shadow-xs"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-[#141413]">
                  Select Channel Format &amp; Schedule
                </h2>
                <p className="text-xs text-[#575652] mt-0.5">
                  Choose any format preset and pick when you want Shorts uploaded daily.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {CHANNEL_PRESETS.map((p) => {
                  const selected = p.id === presetId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPreset(p.id)}
                      className={`text-left border p-4 transition ${
                        selected
                          ? "border-[#266ACA] bg-[#EEF2FA]/60"
                          : "border-[#E2E4EC] bg-white hover:border-[#266ACA]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#141413]">{p.title}</span>
                        <span className="bg-[#EEF2FA] px-2 py-0.5 text-[10px] font-bold text-[#266ACA]">
                          {p.badge}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] text-[#575652] leading-snug">{p.tagline}</p>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#282B2E] mb-1">
                    Channel display name
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full rounded border border-[#D4D7E0] bg-white px-3 py-2 text-sm text-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#282B2E] mb-1">
                    AI Voice
                  </label>
                  <select
                    value={ttsVoice}
                    onChange={(e) => setTtsVoice(e.target.value)}
                    className="w-full rounded border border-[#D4D7E0] bg-white px-3 py-2 text-sm text-[#141413]"
                  >
                    {TTS_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-[#282B2E] mb-1">
                    Daily upload 1 (local)
                  </label>
                  <input
                    type="time"
                    value={localTime1}
                    onChange={(e) => setLocalTime1(e.target.value)}
                    className="w-full rounded border border-[#D4D7E0] bg-white px-3 py-2 text-sm text-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#282B2E] mb-1">
                    Daily upload 2 (local)
                  </label>
                  <input
                    type="time"
                    value={localTime2}
                    onChange={(e) => setLocalTime2(e.target.value)}
                    className="w-full rounded border border-[#D4D7E0] bg-white px-3 py-2 text-sm text-[#141413]"
                  />
                </div>
                <label className="flex items-center gap-2 border border-[#E2E4EC] bg-[#F4F5FA] px-3 py-2 text-xs font-medium text-[#141413] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableStickman}
                    onChange={(e) => setEnableStickman(e.target.checked)}
                    className="accent-[#266ACA]"
                  />
                  Stickman presenter
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#282B2E] mb-1">
                  Custom topics queue (optional — 1 per line)
                </label>
                <textarea
                  rows={3}
                  value={topicQueueText}
                  onChange={(e) => setTopicQueueText(e.target.value)}
                  placeholder="Leave blank to let AI pick fresh topics daily"
                  className="w-full rounded border border-[#D4D7E0] bg-white px-3 py-2 text-xs text-[#141413]"
                />
              </div>

              {health?.googleOAuthConfigured ? (
                <div className="border border-[#E2E4EC] bg-[#F4F5FA] p-3.5 flex items-center justify-between">
                  <span className="text-xs text-[#575652]">
                    Connect YouTube directly via Google OAuth:
                  </span>
                  <a
                    href={`/api/auth/google?preset=${encodeURIComponent(presetId)}`}
                    className="rounded-full border border-[#266ACA] bg-white px-4 py-1.5 text-xs font-semibold text-[#266ACA] hover:bg-[#266ACA] hover:text-white transition"
                  >
                    Connect Google &amp; YouTube
                  </a>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-[#282B2E] mb-1">
                    YouTube OAuth token JSON (optional — or add later from Dashboard)
                  </label>
                  <textarea
                    rows={2}
                    value={ytTokenJson}
                    onChange={(e) => setYtTokenJson(e.target.value)}
                    placeholder='{"token":"...","refresh_token":"..."}'
                    className="w-full rounded border border-[#D4D7E0] bg-white px-3 py-2 text-xs font-mono text-[#141413]"
                  />
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-semibold text-[#575652] hover:text-[#141413]"
                >
                  ← Back to API keys
                </button>
                <button
                  type="submit"
                  disabled={saveBusy}
                  className="inline-flex items-center gap-2 rounded-full bg-[#266ACA] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#1E58B0] disabled:opacity-50"
                >
                  {saveBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save &amp; Open Channels
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </StudioShell>
  );
}

export default function WizardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white text-sm text-[#575652]">
          Loading setup...
        </div>
      }
    >
      <WizardContent />
    </Suspense>
  );
}
