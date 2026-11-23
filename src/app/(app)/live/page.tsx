"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Radio } from "lucide-react";
import { BottomNav, LangSwitch, Logo } from "@/components/ui";
import { HostCard } from "@/components/HostCard";
import { hosts } from "@/lib/data";
import { useI18n } from "@/lib/i18n";

type LiveRoom = { name: string; title: string; viewers: number };

export default function LivePage() {
  const { t } = useI18n();
  const [rooms, setRooms] = useState<LiveRoom[]>([]);

  // Real streams started with "Go Live" (only when LiveKit is configured)
  useEffect(() => {
    const load = () => fetch("/api/rooms").then((r) => r.json()).then((d) => setRooms(d.rooms ?? [])).catch(() => {});
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <main className="pb-28">
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#0b0718]/90 px-4 py-4 backdrop-blur">
        <Logo sub={t.tagline} />
        <LangSwitch />
      </header>

      {rooms.length > 0 && (
        <section className="px-4">
          <h2 className="mb-2 flex items-center gap-2 font-bold"><Radio size={18} className="text-pink" /> {t.live}</h2>
          <div className="space-y-2">
            {rooms.map((r) => (
              <Link key={r.name} href={`/watch/${r.name}`} className="card-border flex items-center justify-between rounded-2xl bg-surface p-4">
                <span className="font-semibold">{r.title}</span>
                <span className="flex items-center gap-1 text-sm text-muted"><Eye size={14} /> {r.viewers}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3 px-4 pt-3">
        {hosts.filter((h) => h.isLive).map((h) => (
          <HostCard key={h.id} host={h} />
        ))}
      </section>
      <BottomNav />
    </main>
  );
}
