"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, BadgeCheck, Copy, Crown, Gem, Heart, MapPin, MoreHorizontal, Armchair, Phone, Radio, Venus } from "lucide-react";
import type { Host } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./ui";

type Props = {
  host: Host;
  chatHref: string;
  onCall: () => void;
  calling?: boolean;
  note?: string;
};

/** Profile screen shared by the sample hosts and real users. */
export function ProfileView({ host, chatHref, onCall, calling, note }: Props) {
  const { t } = useI18n();
  const router = useRouter();
  const [hearts, setHearts] = useState<number[]>([]);
  const [photo, setPhoto] = useState(0);

  const like = () => {
    const k = Date.now();
    setHearts((h) => [...h, k]);
    setTimeout(() => setHearts((h) => h.filter((x) => x !== k)), 2400);
  };

  return (
    <main className="relative min-h-dvh">
      {/* Full-bleed cover photo */}
      <div className="absolute inset-x-0 top-0 h-[68dvh]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={(host.gallery[photo] ?? host.photo).replace("/400?", "/800?")} alt={host.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-[#0b0718]" />
      </div>

      <div className="relative z-10 flex min-h-dvh flex-col px-4 pb-6 pt-4">
        <div className="flex items-start justify-between">
          <div>
            <Logo size="sm" sub={t.tagline} />
            <button onClick={() => router.back()} className="mt-3 grid h-11 w-11 place-items-center rounded-full border border-violet/70 bg-black/40 backdrop-blur" aria-label="Back">
              <ArrowLeft size={20} />
            </button>
          </div>
          <div className="flex flex-col items-end gap-2">
            <button className="grid h-11 w-11 place-items-center rounded-full border border-violet/70 bg-black/40 backdrop-blur" aria-label="More">
              <MoreHorizontal />
            </button>
            <span className="flex items-center gap-1.5 rounded-full border border-white/30 bg-black/50 px-3 py-1 text-sm">
              <span className={`h-2.5 w-2.5 rounded-full ${host.status === "online" ? "bg-green-400" : "bg-gray-500"}`} /> {t[host.status]}
            </span>
            {host.isLive && (
              <span className="flex items-center gap-1.5 rounded-full border border-pink bg-pink/30 px-3 py-1 text-sm font-semibold">
                <Radio size={14} /> {t.live}
              </span>
            )}
          </div>
        </div>

        <div className="flex-1" />

        {/* Name row */}
        <div className="relative flex items-end gap-3">
          <div className="relative">
            <Crown className="absolute -top-5 left-1/2 -translate-x-1/2 text-amber-400" fill="currentColor" size={26} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={host.photo} alt="" className="h-20 w-20 rounded-full border-4 border-amber-400 object-cover" />
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-2.5 text-xs font-bold text-black">
              Lv.{host.level}
            </span>
          </div>
          <div className="flex-1 pb-1">
            <div className="flex items-center gap-2 text-2xl font-extrabold">
              {host.name} {host.verified && <BadgeCheck className="text-sky-400" fill="#fff" stroke="#0ea5e9" />}
            </div>
            <button onClick={() => navigator.clipboard?.writeText(host.id)} className="mt-1 flex items-center gap-1.5 rounded-lg border border-violet/50 bg-violet/20 px-2.5 py-0.5 text-sm text-violet-200">
              ID {host.id} <Copy size={13} />
            </button>
          </div>
          <div className="relative">
            <button onClick={like} className="bg-brand glow grid h-16 w-16 place-items-center rounded-full" aria-label="Like">
              <Heart size={30} fill="#fff" />
            </button>
            {hearts.map((k) => (
              <Heart key={k} size={26} fill="#ff2e88" className="float-heart pointer-events-none absolute left-1/2 top-0 -ml-3 text-pink" />
            ))}
          </div>
        </div>

        {/* Tags */}
        <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
          <span className="flex items-center gap-1.5 rounded-full border border-green-400 bg-green-400/10 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-green-400" /> {t.active}
          </span>
          <span className="rounded-full bg-amber-400 px-3 py-1 text-black">Lv.{host.level}</span>
          <span className="flex items-center gap-1 rounded-full bg-sky-500 px-3 py-1">
            <MapPin size={14} /> {host.country}
          </span>
          {host.age > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-pink px-3 py-1">
              <Venus size={14} /> {host.age}
            </span>
          )}
        </div>

        {/* Gallery */}
        <div className="card-border mt-4 grid grid-cols-4 gap-2 rounded-2xl bg-surface/70 p-2 backdrop-blur">
          {host.gallery.map((g, i) => (
            <button key={g} onClick={() => setPhoto(i)} className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 ${photo === i ? "border-pink" : "border-violet/40"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g} alt="" className="h-full w-full object-cover" />
              {i === 0 && host.isLive && (
                <span className="absolute right-1 top-1 rounded-full bg-pink px-1.5 text-[9px] font-bold">● LIVE</span>
              )}
            </button>
          ))}
        </div>

        {/* Close friends */}
        <div className="card-border mt-4 rounded-2xl bg-surface/80 p-3">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-bold">👥 {t.closeFriends} (0/3)</div>
            <button className="text-sm text-violet-300">{t.viewAll} →</button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-violet/40 py-3 text-center text-xs text-muted">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-surface-2">
                  <Armchair size={20} className="text-violet-300" />
                </span>
                {t.waiting}
              </div>
            ))}
          </div>
        </div>

        {note && <p className="mt-4 text-center text-sm text-amber-300">{note}</p>}

        {/* CTA */}
        <div className="mt-5 flex items-center gap-3">
          <Link href={chatHref} className="glow grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet to-magenta text-xl font-black italic">
            {t.sayHi}
          </Link>
          <button onClick={onCall} disabled={calling} className="disabled:opacity-60 bg-brand glow flex h-16 flex-1 items-center justify-center gap-3 rounded-full">
            <Phone size={24} fill="currentColor" />
            <span className="leading-tight">
              <span className="block text-xl font-extrabold">{t.videoCall}</span>
              {host.pricePerMin > 0 && (
                <span className="flex items-center justify-center gap-1 text-sm">
                  <Gem size={14} className="text-amber-300" /> {host.pricePerMin}
                  {t.perMin}
                </span>
              )}
            </span>
          </button>
        </div>
      </div>
    </main>
  );
}

