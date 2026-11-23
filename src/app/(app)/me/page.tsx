"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Gem, Globe, LogOut, Settings, Wallet } from "lucide-react";
import { BottomNav, LangSwitch } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { avatarFor, supabase } from "@/lib/supabase";

export default function MePage() {
  const { t } = useI18n();
  const { ready, session, profile, refreshProfile, signOut } = useAuth();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fill the form once the profile loads
    setName(profile.name);
    setCity(profile.city ?? "");
    setIsHost(profile.is_host);
  }, [profile]);

  if (ready && !session) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 pb-28 text-center">
        <p className="text-muted">{t.loginToContinue}</p>
        <Link href="/login?next=/me" className="bg-brand glow rounded-full px-10 py-4 text-lg font-bold">
          {t.login}
        </Link>
        <BottomNav />
      </main>
    );
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    await supabase().from("profiles").update({ name: name.trim() || profile.name, city: city.trim() || null, is_host: isHost }).eq("id", profile.id);
    await refreshProfile();
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <main className="min-h-dvh pb-28">
      <div className="bg-brand relative rounded-b-[2rem] px-5 pb-8 pt-10">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile ? avatarFor(profile) : undefined} alt="" className="h-20 w-20 rounded-full border-4 border-white/70 object-cover" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-2xl font-extrabold">{profile?.name ?? "..."}</div>
            <div className="truncate text-sm text-white/80">{session?.user.email}</div>
            <span className="mt-1 inline-block rounded-full bg-amber-400 px-2.5 text-xs font-bold text-black">{t.level} 1</span>
          </div>
        </div>
      </div>

      <section className="space-y-3 px-4 pt-5">
        <div className="card-border flex items-center justify-between rounded-2xl bg-surface p-4">
          <div className="flex items-center gap-3">
            <Gem className="text-amber-300" />
            <div>
              <div className="text-sm text-muted">{t.coins}</div>
              <div className="text-xl font-extrabold">{profile?.coins ?? 0}</div>
            </div>
          </div>
          <button className="bg-brand rounded-full px-5 py-2 font-bold">{t.recharge}</button>
        </div>

        <form onSubmit={save} className="card-border space-y-3 rounded-2xl bg-surface p-4">
          <div className="font-bold">{t.editProfile}</div>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.yourName} maxLength={40}
            className="w-full rounded-xl border border-line bg-bg px-4 py-3 outline-none focus:border-pink" />
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder={t.city} maxLength={40}
            className="w-full rounded-xl border border-line bg-bg px-4 py-3 outline-none focus:border-pink" />
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={isHost} onChange={(e) => setIsHost(e.target.checked)} className="h-5 w-5 accent-pink-500" />
            {t.becomeHost}
          </label>
          <button className="bg-brand w-full rounded-full py-3 font-bold">{saved ? `✓ ${t.saved}` : t.save}</button>
        </form>

        <div className="card-border divide-y divide-line overflow-hidden rounded-2xl bg-surface">
          <Row icon={<Wallet size={20} />} label={t.wallet} />
          <div className="flex items-center justify-between px-4 py-3">
            <span className="flex items-center gap-3"><Globe size={20} /> {t.language}</span>
            <LangSwitch />
          </div>
          <Row icon={<Settings size={20} />} label={t.settings} />
          <Row icon={<LogOut size={20} />} label={t.logout} onClick={signOut} />
        </div>
      </section>
      <BottomNav />
    </main>
  );
}

function Row({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center justify-between px-4 py-4 text-left hover:bg-surface-2">
      <span className="flex items-center gap-3">{icon} {label}</span>
      <ChevronRight size={18} className="text-muted" />
    </button>
  );
}
