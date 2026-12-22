"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

export function StudioFooter() {
  return (
    <footer className="bg-black text-white border-t border-white/20">
      <div className="mx-auto max-w-7xl px-6 lg:px-14 py-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* Left Wordmark */}
        <div className="flex items-center gap-3">
          <span className="text-2xl font-extrabold tracking-tight lowercase text-white">
            autoshorts
          </span>
          <span className="h-5 w-px bg-white/25" />
          <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 leading-tight">
            Creator
            <br />
            Automation
          </span>
        </div>

        {/* Center Legal / Nav Row */}
        <div className="text-[11px] text-zinc-400 space-y-1.5">
          <div className="text-zinc-300">
            ©2026 AutoShorts Studio · Built on Next.js, Supabase &amp; FFmpeg Worker
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-zinc-400">
            <Link href="/" className="hover:text-white transition">
              Overview
            </Link>
            <Link href="/dashboard" className="hover:text-white transition">
              Channels &amp; Runs
            </Link>
            <Link href="/wizard?step=2" className="hover:text-white transition">
              API Setup
            </Link>
            <Link href="/wizard?step=3" className="hover:text-white transition">
              Create Channel
            </Link>
          </div>
        </div>

        {/* Right Platform Tag */}
        <div className="text-xs font-semibold tracking-widest uppercase text-zinc-300">
          YT · IG · AI
        </div>
      </div>
    </footer>
  );
}

export function StudioShell({
  creatorName,
  creatorEmail,
  children,
}: {
  creatorName?: string | null;
  creatorEmail?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  const navItems = [
    { href: "/", label: "What we automate" },
    { href: "/dashboard", label: "Channels & Runs" },
    { href: "/wizard?step=3", label: "New Channel" },
    { href: "/wizard?step=2", label: "API Keys" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141413]">
      {/* Fixed TCS-Style Solid Black Header */}
      <header className="sticky top-0 z-50 h-[68px] bg-black text-white border-b border-white/10">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-5 lg:px-14">
          {/* Left Wordmark + Primary Links */}
          <div className="flex items-center gap-10">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <span className="text-[22px] font-extrabold tracking-tight lowercase text-white">
                autoshorts
              </span>
              <span className="hidden sm:inline-block border-l border-white/30 pl-2.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-300 leading-[1.25]">
                Creator
                <br />
                Studio
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium">
              {navItems.map((item) => {
                const baseHref = item.href.split("?")[0];
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === baseHref &&
                      !(item.href.includes("step=2") && pathname === "/wizard");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`transition py-1 border-b-2 ${
                      isActive
                        ? "text-white border-[#266ACA]"
                        : "text-zinc-300 border-transparent hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Global/Account Zone */}
          <div className="flex items-center gap-4 text-xs">
            <span className="hidden lg:inline-flex items-center gap-1.5 text-zinc-300">
              <Globe className="h-3.5 w-3.5 text-zinc-400" />
              Global (IST/UTC)
            </span>

            {creatorEmail && (
              <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-white/20">
                <div className="text-right leading-tight">
                  <div className="font-semibold text-white">
                    {creatorName || creatorEmail.split("@")[0]}
                  </div>
                  <div className="text-[10px] text-zinc-400 max-w-[140px] truncate">
                    {creatorEmail}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white hover:text-black transition"
                >
                  <LogOut className="h-3 w-3" />
                  Sign out
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-1.5 text-zinc-200 hover:text-white"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden bg-black border-b border-white/15 px-5 py-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-zinc-200 hover:text-white border-b border-white/10"
              >
                {item.label}
              </Link>
            ))}
            {creatorEmail && (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out ({creatorEmail})
              </button>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

      <StudioFooter />
    </div>
  );
}
