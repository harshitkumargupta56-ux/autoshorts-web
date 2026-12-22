"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Clapperboard, LayoutDashboard, Sparkles, Wand2 } from "lucide-react";

export function Navbar({ creatorEmail }: { creatorEmail?: string | null }) {
  const pathname = usePathname();
  const [resolvedEmail, setResolvedEmail] = useState<string | null>(creatorEmail ?? null);

  useEffect(() => {
    if (creatorEmail !== undefined) {
      setResolvedEmail(creatorEmail);
      return;
    }
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { creator?: { email?: string } | null } | null) => {
        if (d?.creator?.email) setResolvedEmail(d.creator.email);
      })
      .catch(() => {});
  }, [creatorEmail]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07090f]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-violet-600 text-slate-950 shadow-lg shadow-cyan-500/20">
            <Clapperboard className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white">
              AutoShorts
            </span>
            <span className="ml-1.5 rounded-md bg-cyan-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-cyan-300 border border-cyan-400/20">
              STUDIO
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3 text-sm">
          <Link
            href="/wizard"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
              pathname === "/wizard"
                ? "bg-white/15 text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Wand2 className="h-4 w-4 text-cyan-400" />
            <span className="hidden sm:inline">Setup Wizard</span>
            <span className="sm:hidden">Setup</span>
          </Link>

          <Link
            href="/dashboard"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
              pathname === "/dashboard"
                ? "bg-white/15 text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <LayoutDashboard className="h-4 w-4 text-violet-400" />
            <span>Dashboard</span>
          </Link>

          {resolvedEmail ? (
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {resolvedEmail}
            </span>
          ) : (
            <Link
              href="/wizard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-950 shadow-md shadow-cyan-500/25 hover:brightness-110 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Start Free
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
