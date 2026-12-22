"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Clock, Mic, Play, Sparkles } from "lucide-react";
import { CHANNEL_PRESETS } from "@/lib/presets";

const FORMAT_DETAILS: Record<
  string,
  { tag: string; audience: string; duration: string; visualSummary: string }
> = {
  tech_hindi: {
    tag: "TECH & AI",
    audience: "Hindi Tech & Science Viewers",
    duration: "25–34 sec · 4-Beat Hook",
    visualSummary:
      "Dark sci-fi documentary visuals paired with a live animated Stickman explainer & telemetry metric cards.",
  },
  hindi_kids: {
    tag: "KIDS RHYMES",
    audience: "Toddlers & Ages 2–6",
    duration: "25–35 sec · Musical Loop",
    visualSummary:
      "Built-in 3D-shaded animated mascot character singing cheerful Hindi rhymes with colorful moving skies and hills.",
  },
  hindi_mythology: {
    tag: "MYTHOLOGY",
    audience: "Cultural Storytelling Viewers",
    duration: "38–45 sec · Dramatic Arc",
    visualSummary:
      "Ornate golden Indian mythology paintings, lower-third Devanagari captions, and golden storyteller portrait overlay.",
  },
  anime_shorts: {
    tag: "ANIME SERIES",
    audience: "10-Episode Series Binge Viewers",
    duration: "20–28 sec · Episode Cliffhanger",
    visualSummary:
      "Japanese anime cinema framing with viral top episode banner and continuous 10-episode story memory.",
  },
};

export function FormatSpotlight() {
  const [activeId, setActiveId] = useState(CHANNEL_PRESETS[0].id);
  const activePreset =
    CHANNEL_PRESETS.find((p) => p.id === activeId) ?? CHANNEL_PRESETS[0];
  const detail = FORMAT_DETAILS[activePreset.id];

  return (
    <section className="bg-[#F4F5FA] py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-14">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4873B8]">
              Interactive Format Spotlight
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#141413]">
              Explore every Shorts channel format
            </h2>
          </div>
          <p className="text-xs text-[#575652]">
            Click any vertical tab to inspect its production pipeline
          </p>
        </div>

        {/* TCS "Meet us here" Horizontal Accordion Spotlight */}
        <div className="flex flex-col lg:flex-row gap-3 min-h-[340px]">
          {/* Active Expanded Card */}
          <div className="flex-1 rounded-xl bg-white border border-[#E3E5EE] p-6 sm:p-8 flex flex-col md:flex-row gap-6 shadow-xs">
            {/* Vertical Steel-Blue Label Strip */}
            <div className="hidden md:flex flex-col justify-between items-center w-10 border-r border-[#EAECEF] pr-4 shrink-0">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#4873B8]">
                ACTIVE
              </span>
              <span
                className="text-sm font-bold tracking-wider uppercase text-[#4873B8] whitespace-nowrap"
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              >
                {detail.tag}
              </span>
            </div>

            <div className="flex-1 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#4873B8]">
                  <span className="rounded bg-[#EEF2FA] px-2.5 py-0.5">{detail.tag}</span>
                  <span className="text-[#6E6D68]">· {detail.audience}</span>
                </div>

                <h3 className="font-display mt-3 text-2xl font-bold text-[#141413]">
                  {activePreset.title}
                </h3>

                <p className="mt-3 text-sm text-[#4A4B50] leading-relaxed">
                  {detail.visualSummary}
                </p>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg bg-[#F7F8FC] px-3.5 py-2.5 border border-[#E8EBF5]">
                    <div className="text-[#6E6D68] flex items-center gap-1">
                      <Mic className="h-3.5 w-3.5 text-[#266ACA]" /> Voice
                    </div>
                    <div className="mt-0.5 font-semibold text-[#141413]">
                      {activePreset.tts_voice}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#F7F8FC] px-3.5 py-2.5 border border-[#E8EBF5]">
                    <div className="text-[#6E6D68] flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#266ACA]" /> Runtime
                    </div>
                    <div className="mt-0.5 font-semibold text-[#141413]">
                      {detail.duration}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#F7F8FC] px-3.5 py-2.5 border border-[#E8EBF5]">
                    <div className="text-[#6E6D68] flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 text-[#266ACA]" /> Schedule
                    </div>
                    <div className="mt-0.5 font-semibold text-[#141413]">
                      2x Daily Auto
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 pt-4 border-t border-[#EAECEF] flex flex-wrap items-center justify-between gap-3">
                <a
                  href={activePreset.sampleShortUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#141413] hover:text-[#266ACA] transition"
                >
                  <Play className="h-3.5 w-3.5 text-[#266ACA] fill-current" />
                  Watch Live Output →
                </a>

                <Link
                  href={`/wizard?preset=${activePreset.id}&step=3`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#266ACA] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1E58B0] transition"
                >
                  Launch This Channel
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Inactive Narrow Accordion Strips (Desktop) / Compact Buttons (Mobile) */}
          <div className="flex lg:flex-row flex-col gap-3">
            {CHANNEL_PRESETS.filter((p) => p.id !== activeId).map((p) => {
              const d = FORMAT_DETAILS[p.id];
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveId(p.id)}
                  className="lg:w-[72px] rounded-xl bg-white border border-[#E3E5EE] hover:border-[#266ACA] px-4 py-4 lg:py-6 flex lg:flex-col items-center justify-between transition group cursor-pointer"
                >
                  <span className="text-[11px] font-mono text-[#6E6D68] group-hover:text-[#266ACA]">
                    0{CHANNEL_PRESETS.findIndex((x) => x.id === p.id) + 1}
                  </span>
                  <span className="lg:hidden text-xs font-bold text-[#141413]">
                    {p.title}
                  </span>
                  <span
                    className="hidden lg:block text-xs font-bold tracking-wider uppercase text-[#4873B8] group-hover:text-[#266ACA] whitespace-nowrap"
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  >
                    {d.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
