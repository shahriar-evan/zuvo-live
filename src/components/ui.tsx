"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Globe, Home, Radio, Plus, MessageSquareText, User, ChevronDown, Check } from "lucide-react";
import { LANGUAGES, useI18n } from "@/lib/i18n";

export function Logo({ size = "md", sub }: { size?: "sm" | "md" | "lg"; sub?: string }) {
  const s = { sm: "h-9 w-9 text-lg", md: "h-11 w-11 text-xl", lg: "h-14 w-14 text-2xl" }[size];
  const txt = { sm: "text-xl", md: "text-2xl", lg: "text-3xl" }[size];
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark className={`glow rounded-2xl ${s}`} />
      <div className="leading-tight">
        <div className={`whitespace-nowrap font-extrabold tracking-tight ${txt}`}>
          Zuvo <span className="text-brand">Live</span>
        </div>
        {sub && <div className="max-w-[170px] truncate text-[11px] text-muted">{sub}</div>}
      </div>
    </div>
  );
}

/** Brand mark: chat bubble + play button + live dot. Same artwork as src/app/icon.svg */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="zuvo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff2e88" />
          <stop offset=".5" stopColor="#e23cf5" />
          <stop offset="1" stopColor="#8b3dff" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#zuvo-g)" />
      <path d="M32 13c-11 0-20 7.6-20 17.5 0 5.4 2.7 10.2 7 13.4L17.5 52l9-4.4c1.7.4 3.6.7 5.5.7 11 0 20-7.6 20-17.8S43 13 32 13z" fill="#fff" />
      <path d="M27.5 23.5v14l11.5-7z" fill="url(#zuvo-g)" />
      <circle cx="47" cy="17" r="5" fill="#fff" />
      <circle cx="47" cy="17" r="2.6" fill="#ff2e88" />
    </svg>
  );
}

export function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={t.language}
        className="flex items-center gap-1 rounded-full border border-violet/60 bg-surface-2 px-3 py-2 text-sm"
      >
        <Globe size={18} />
        <span className="uppercase">{lang}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-40 overflow-hidden rounded-2xl border border-line bg-surface shadow-xl">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-surface-2"
            >
              <span>
                {l.native} <span className="text-muted">· {l.label}</span>
              </span>
              {lang === l.code && <Check size={16} className="text-pink" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function BottomNav() {
  const { t } = useI18n();
  const path = usePathname();
  const items = [
    { href: "/app", icon: Home, label: t.home },
    { href: "/live", icon: Radio, label: t.live },
    null,
    { href: "/inbox", icon: MessageSquareText, label: t.inbox, badge: 3 },
    { href: "/me", icon: User, label: t.profile },
  ];
  return (
    <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-line/60 bg-[#0d0820]/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="grid grid-cols-5 items-end">
        {items.map((it, i) =>
          it === null ? (
            <div key={i} className="flex justify-center">
              <Link
                href="/go-live"
                aria-label={t.goLive}
                className="bg-brand glow -mt-7 grid h-16 w-16 place-items-center rounded-full border-4 border-[#0d0820]"
              >
                <Plus size={30} strokeWidth={3} />
              </Link>
            </div>
          ) : (
            <Link key={it.href} href={it.href} className="relative flex flex-col items-center gap-1 py-2.5">
              <it.icon size={24} className={path === it.href ? "text-pink" : "text-muted"} />
              <span className={`text-xs ${path === it.href ? "font-semibold text-pink" : "text-muted"}`}>{it.label}</span>
              {it.badge && (
                <span className="absolute right-[22%] top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-pink px-1 text-[10px] font-bold">
                  {it.badge}
                </span>
              )}
              {path === it.href && <span className="h-0.5 w-6 rounded-full bg-pink" />}
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}

export function StatusPill({ status }: { status: "online" | "busy" | "offline" }) {
  const { t } = useI18n();
  const color = { online: "bg-green-400", busy: "bg-amber-400", offline: "bg-gray-500" }[status];
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium backdrop-blur">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {t[status]}
    </span>
  );
}

export function LiveBadge() {
  const { t } = useI18n();
  return (
    <span className="flex items-center gap-1 rounded-full bg-pink px-2.5 py-1 text-xs font-bold uppercase">
      <Radio size={12} /> {t.live}
    </span>
  );
}
