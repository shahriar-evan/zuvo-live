"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, Heart, MessageCircle, Phone, Plus } from "lucide-react";
import { BottomNav, Logo } from "@/components/ui";
import { conversations, getHost, hosts } from "@/lib/data";
import { useI18n } from "@/lib/i18n";

export default function InboxPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<"msg" | "friends">("msg");

  return (
    <main className="min-h-dvh pb-28">
      <header className="px-4 pt-4">
        <div className="flex items-center justify-between">
          <Logo sub={t.tagline} />
          <div className="flex gap-2">
            <IconBtn badge={5}><Bell size={20} /></IconBtn>
            <IconBtn><Phone size={20} /></IconBtn>
            <IconBtn><Plus size={20} /></IconBtn>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 border-b border-line">
          <TabBtn active={tab === "msg"} onClick={() => setTab("msg")} icon={<MessageCircle size={20} />}>{t.messages}</TabBtn>
          <TabBtn active={tab === "friends"} onClick={() => setTab("friends")} icon={<Heart size={20} />}>{t.friends}</TabBtn>
        </div>
      </header>

      <section className="space-y-3 px-4 pt-4">
        {tab === "msg"
          ? conversations.map((c) => {
              const h = getHost(c.hostId)!;
              return (
                <Link key={c.hostId} href={`/inbox/${h.id}`} className="card-border flex items-center gap-3 rounded-2xl bg-surface/80 p-3">
                  <Avatar src={h.photo} online={h.status === "online"} />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between">
                      <span className="text-lg font-bold">{h.name}</span>
                      <span className="text-xs text-muted">{t.justNow}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-muted">{c.last}</span>
                      {c.unread > 0 && (
                        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-pink px-1.5 text-xs font-bold">{c.unread}</span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })
          : hosts.slice(0, 5).map((h) => (
              <div key={h.id} className="card-border flex items-center gap-3 rounded-2xl bg-surface/80 p-3">
                <Avatar src={h.photo} online={h.status === "online"} />
                <div className="flex-1 text-lg font-bold">{h.name}</div>
                <Link href={`/call/${h.id}?out=1`} className="bg-brand grid h-10 w-10 place-items-center rounded-full">
                  <Phone size={18} fill="currentColor" />
                </Link>
              </div>
            ))}
      </section>
      <BottomNav />
    </main>
  );
}

function Avatar({ src, online }: { src: string; online: boolean }) {
  return (
    <div className="relative shrink-0">
      <div className="bg-brand rounded-full p-0.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="h-14 w-14 rounded-full border-2 border-[#150e2c] object-cover" />
      </div>
      {online && <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#150e2c] bg-green-400" />}
    </div>
  );
}

function IconBtn({ children, badge }: { children: React.ReactNode; badge?: number }) {
  return (
    <button className="relative grid h-11 w-11 place-items-center rounded-full border border-magenta/60 bg-surface-2">
      {children}
      {badge && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-pink text-[10px] font-bold">{badge}</span>}
    </button>
  );
}

function TabBtn({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`flex items-center justify-center gap-2 pb-3 text-lg font-bold ${active ? "border-b-2 border-pink text-white" : "text-muted"}`}>
      {icon} {children}
    </button>
  );
}
