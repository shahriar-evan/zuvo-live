"use client";

import Link from "next/link";
import { useState } from "react";
import { Coffee, Flame, HeartHandshake, Mic, Music, PartyPopper, Search, Users } from "lucide-react";
import { BottomNav, LangSwitch, Logo } from "@/components/ui";
import { HostCard } from "@/components/HostCard";
import { hosts, partyRooms } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { usePeople } from "@/lib/usePeople";

type Tab = "hot" | "live" | "party" | "match";

export function AppHome() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("hot");
  const tabs: Tab[] = ["hot", "live", "party", "match"];
  const { ready, session } = useAuth();
  const { people, loaded } = usePeople();
  const onlinePeople = people.filter((p) => p.status === "online");

  return (
    <main className="pb-28">
      <header className="sticky top-0 z-30 bg-[#0b0718]/90 px-4 pb-2 pt-4 backdrop-blur">
        <div className="flex items-center justify-between">
          <Logo sub={t.tagline} />
          <div className="flex items-center gap-2">
            <button aria-label={t.search} className={`${session ? "grid" : "hidden"} h-10 w-10 place-items-center rounded-full hover:bg-surface-2`}>
              <Search size={22} />
            </button>
            <LangSwitch />
            {ready && !session && (
              <Link href="/login" className="bg-brand whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-bold">
                {t.login}
              </Link>
            )}
          </div>
        </div>
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto border-b border-line/70 pb-2">
          {tabs.map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2 text-[15px] font-semibold transition ${
                tab === k ? "bg-pink text-white shadow-lg shadow-pink/30" : "text-muted hover:text-white"
              }`}
            >
              {k === "hot" && <Flame size={16} fill={tab === k ? "currentColor" : "none"} />}
              {t[k]}
            </button>
          ))}
        </div>
      </header>

      <section className="px-4 pt-3">
        {tab === "hot" && session && (
          <div className="mb-5">
            <h2 className="mb-2 flex items-center gap-2 font-bold">
              <Users size={18} className="text-pink" /> {t.people}
              {onlinePeople.length > 0 && <span className="text-sm font-normal text-green-400">● {onlinePeople.length} {t.online}</span>}
            </h2>
            {loaded && people.length === 0 ? (
              <p className="card-border rounded-2xl bg-surface p-4 text-sm text-muted">{t.noPeople}</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {people.map((p) => (
                  <HostCard key={p.id} host={p} href={`/u/${p.id}`} />
                ))}
              </div>
            )}
            <h2 className="mb-2 mt-6 font-bold text-muted">{t.demoHosts}</h2>
          </div>
        )}
        {(tab === "hot" || tab === "live") && (
          <div className="grid grid-cols-2 gap-3">
            {hosts
              .filter((h) => (tab === "live" ? h.isLive : true))
              .sort((a, b) => (tab === "hot" ? b.viewers - a.viewers : 0))
              .map((h) => (
                <HostCard key={h.id} host={h} />
              ))}
          </div>
        )}

        {tab === "party" && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold">{t.partyRooms}</h2>
            {partyRooms.map((r) => (
              <div key={r.id} className="card-border flex items-center gap-3 rounded-2xl bg-surface p-3">
                <RoomIcon kind={r.icon} />
                <div className="flex-1">
                  <div className="font-semibold">{r.title}</div>
                  <div className="mt-1 flex items-center gap-1 text-sm text-muted">
                    <Users size={14} /> {r.filled}/{r.seats}
                  </div>
                </div>
                <Link href={`/call/${r.id}?party=1`} className="bg-brand rounded-full px-5 py-2 text-sm font-bold">
                  {t.join}
                </Link>
              </div>
            ))}
          </div>
        )}

        {tab === "match" && (
          <div className="card-border mt-6 flex flex-col items-center rounded-3xl bg-surface p-8 text-center">
            <div className="relative mb-6 grid h-32 w-32 place-items-center">
              <span className="ring-pulse absolute inset-0 rounded-full" />
              <div className="bg-brand glow grid h-28 w-28 place-items-center rounded-full">
                <HeartHandshake size={48} />
              </div>
            </div>
            <h2 className="text-2xl font-extrabold">{t.findMatch}</h2>
            <p className="mt-2 text-muted">{t.matchDesc}</p>
            <Link
              href={`/call/${hosts[2].id}`}
              className="bg-brand glow mt-6 w-full rounded-full py-4 text-lg font-bold"
            >
              {t.startMatching}
            </Link>
          </div>
        )}
      </section>

      <BottomNav />
    </main>
  );
}

const ROOM_ICONS = {
  music: { Icon: Music, bg: "from-pink to-magenta" },
  mic: { Icon: Mic, bg: "from-violet to-magenta" },
  coffee: { Icon: Coffee, bg: "from-amber-500 to-pink" },
  party: { Icon: PartyPopper, bg: "from-sky-500 to-violet" },
} as const;

function RoomIcon({ kind }: { kind: keyof typeof ROOM_ICONS }) {
  const { Icon, bg } = ROOM_ICONS[kind];
  return (
    <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${bg} shadow-lg`}>
      <Icon size={30} strokeWidth={2.2} />
    </div>
  );
}
