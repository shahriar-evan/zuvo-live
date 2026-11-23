"use client";

// Desktop website (shown on laptops/PCs). Phones see the app instead.
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight, ChevronDown, Gem, Globe2, HeartHandshake, MessageCircle, Play, Radio, ShieldCheck,
  Users, Venus, Video, X, Check, Crown,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { landingDict } from "@/lib/landing-i18n";
import { useAuth } from "@/lib/auth";
import { hosts } from "@/lib/data";
import { COIN_PACKS, PLAY_STORE_URL, VIP_PRICE } from "@/lib/site";
import { LangSwitch, LogoMark } from "./ui";

const FEATURE_ICONS = [Video, Radio, Users, HeartHandshake, MessageCircle, ShieldCheck];

export function Landing() {
  const { lang } = useI18n();
  const L = landingDict[lang];
  const { session } = useAuth();
  const startHref = session ? "/app" : "/login?next=/app";
  const [onlineCount, setOnlineCount] = useState(12480);
  const [welcome, setWelcome] = useState(false);

  // Gently moving "online now" number + one-time welcome popup.
  useEffect(() => {
    const id = setInterval(() => setOnlineCount((n) => n + Math.round(Math.random() * 20 - 8)), 3000);
    if (!sessionStorage.getItem("zuvo-welcome")) {
      const t = setTimeout(() => setWelcome(true), 1200);
      return () => (clearInterval(id), clearTimeout(t));
    }
    return () => clearInterval(id);
  }, []);

  const closeWelcome = () => {
    sessionStorage.setItem("zuvo-welcome", "1");
    setWelcome(false);
  };

  // Three columns of photo cards, the middle one offset like a masonry wall.
  const cols = [hosts.slice(0, 3), hosts.slice(3, 6), [hosts[6], hosts[7], hosts[0]]];

  return (
    <div className="min-h-dvh bg-[#07040f] text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#07040f]/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-10 px-8 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark className="h-11 w-11 rounded-2xl" />
            <span className="text-2xl font-extrabold tracking-tight">
              Zuvo <span className="text-brand">Live</span>
            </span>
          </Link>
          <nav className="flex gap-8 text-[17px] font-semibold text-white/60">
            <Link href={startHref} className="border-b-2 border-pink pb-1 text-white">{lang === "bn" ? "ভিডিও চ্যাট" : "Video Chat"}</Link>
            <a href="#features" className="hover:text-white">{L.navFeatures}</a>
            <a href="#pricing" className="hover:text-white">{L.navPricing}</a>
            <a href="#faq" className="hover:text-white">{L.navFaq}</a>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <a href="#pricing" className="flex items-center gap-2 rounded-full border border-magenta/60 bg-magenta/10 px-5 py-2.5 font-semibold">
              <Gem size={18} className="text-amber-300" /> {L.navPricing}
            </a>
            <LangSwitch />
            {session ? (
              <Link href="/app" className="bg-brand rounded-full px-6 py-2.5 font-bold">{L.openApp}</Link>
            ) : (
              <Link href="/login?next=/app" className="rounded-full bg-white px-6 py-2.5 font-bold text-black">{L.login}</Link>
            )}
          </div>
        </div>
      </header>

      {/* HERO: start panel + photo wall */}
      <section className="mx-auto grid max-w-[1400px] grid-cols-[1fr_1fr] gap-6 px-8 pb-16 pt-6">
        <div className="relative flex min-h-[640px] flex-col overflow-hidden rounded-[2rem] border border-white/5 bg-gradient-to-br from-[#1a1033] via-[#0e0820] to-[#0a0616] p-8">
          <div className="absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-pink/25 blur-[100px]" />
          <div className="absolute -right-10 -top-10 h-72 w-72 rounded-full bg-violet/30 blur-[100px]" />

          <div className="relative flex flex-1 flex-col items-center justify-center text-center">
            <LogoMark className="glow mb-6 h-20 w-20 rounded-3xl" />
            <h1 className="text-6xl font-extrabold leading-[1.05] tracking-tight">
              {L.heroTitle1}
              <br />
              <span className="text-brand">{L.heroTitle2}</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-white/70">{L.heroSub}</p>
            <p className="mt-6 flex items-center gap-2 text-lg">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-green-400" />
              <b>{onlineCount.toLocaleString("en-US")}</b> {L.onlineNow}
            </p>
          </div>

          <div className="relative flex items-center gap-3">
            <FilterPill icon={<Venus size={18} className="text-pink" />} label={lang === "bn" ? "লিঙ্গ" : "Gender"} />
            <FilterPill icon={<Globe2 size={18} className="text-sky-400" />} label={lang === "bn" ? "দেশ" : "Country"} />
            <Link href={startHref} className="bg-brand glow ml-auto flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full py-3 pl-6 pr-5 text-lg font-extrabold 2xl:py-2 2xl:pl-2">
              <span className="hidden -space-x-3 2xl:flex">
                {hosts.slice(0, 3).map((h) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={h.id} src={h.photo} alt="" className="h-11 w-11 rounded-full border-2 border-[#e23cf5] object-cover" />
                ))}
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span className="text-xs font-semibold text-white/80">{L.heroCtaSmall}</span>
                {L.heroCta}
              </span>
              <ArrowRight />
            </Link>
          </div>
        </div>

        <div className="grid h-[640px] grid-cols-3 gap-3 overflow-hidden rounded-[2rem]">
          {cols.map((col, i) => (
            <div key={i} className={`flex flex-col gap-3 ${i === 1 ? "-mt-20" : ""}`}>
              {col.map((h, j) => (
                <Link
                  key={`${h.id}-${j}`}
                  href={`/host/${h.id}`}
                  className={`group relative overflow-hidden rounded-2xl ${j === 1 ? "h-[300px]" : "h-[340px]"} shrink-0`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={h.photo} alt={h.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-bold text-green-400">● ONLINE</span>
                  <span className="absolute bottom-3 left-4 text-xl font-bold">
                    {h.name}, {h.age}
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-[1200px] scroll-mt-24 px-8 py-20">
        <h2 className="text-center text-5xl font-extrabold">{L.featuresTitle}</h2>
        <div className="mt-14 grid grid-cols-3 gap-6">
          {L.features.map(([title, desc], i) => {
            const Icon = FEATURE_ICONS[i];
            return (
              <div key={title} className="card-border rounded-3xl bg-surface/70 p-8">
                <span className="bg-brand mb-5 grid h-14 w-14 place-items-center rounded-2xl">
                  <Icon size={26} />
                </span>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-2 text-white/65">{desc}</p>
              </div>
            );
          })}
        </div>

        <h2 className="mt-28 text-center text-4xl font-extrabold">{L.howTitle}</h2>
        <div className="mt-12 grid grid-cols-3 gap-6">
          {L.steps.map(([title, desc], i) => (
            <div key={title} className="flex items-start gap-4">
              <span className="text-brand text-6xl font-black leading-none">{i + 1}</span>
              <div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-1 text-white/65">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="scroll-mt-20 bg-gradient-to-b from-[#120a26] to-[#07040f] py-24">
        <div className="mx-auto max-w-[1200px] px-8">
          <h2 className="text-center text-5xl font-extrabold">{L.pricingTitle}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-white/65">{L.pricingSub}</p>

          <div className="mt-14 grid grid-cols-4 gap-5">
            {COIN_PACKS.map((p) => {
              const popular = "popular" in p && p.popular;
              return (
                <div
                  key={p.id}
                  className={`relative flex flex-col rounded-3xl p-7 ${popular ? "bg-brand glow" : "card-border bg-surface"}`}
                >
                  {popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-black">
                      {L.popular}
                    </span>
                  )}
                  <Gem size={34} className="text-amber-300" />
                  <div className="mt-4 text-4xl font-extrabold">{p.coins.toLocaleString("en-US")}</div>
                  <div className="text-white/75">{L.coins}</div>
                  {p.bonus > 0 && <div className="mt-2 text-sm font-semibold text-amber-200">+{p.bonus} {L.bonus}</div>}
                  <div className="mt-6 text-3xl font-extrabold">৳{p.price.toLocaleString("en-US")}</div>
                  <Link
                    href={startHref}
                    className={`mt-6 rounded-full py-3 text-center font-bold ${popular ? "bg-white text-black" : "bg-brand"}`}
                  >
                    {L.buy}
                  </Link>
                </div>
              );
            })}
          </div>

          <div className="card-border mt-8 flex items-center gap-10 rounded-3xl bg-gradient-to-r from-amber-500/15 via-surface to-surface p-8">
            <Crown size={56} className="shrink-0 text-amber-400" fill="currentColor" />
            <div className="flex-1">
              <h3 className="text-2xl font-extrabold">{L.vipTitle}</h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-8 gap-y-1.5 text-white/80">
                {L.vipPerks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2"><Check size={16} className="text-green-400" /> {perk}</li>
                ))}
              </ul>
            </div>
            <div className="text-right">
              <div className="text-4xl font-extrabold">৳{VIP_PRICE}<span className="text-lg text-white/60">{L.perMonth}</span></div>
              <Link href={startHref} className="mt-3 inline-block rounded-full bg-amber-400 px-8 py-3 font-bold text-black">{L.joinVip}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-[1000px] scroll-mt-20 px-8 py-24">
        <h2 className="text-center text-5xl font-extrabold">{L.faqTitle}</h2>
        <div className="mt-12 space-y-4">
          {L.faqs.map(([q, a]) => (
            <details key={q} className="group card-border rounded-3xl bg-surface/80 px-8 py-6 open:bg-surface-2">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-bold">
                {q}
                <ChevronDown className="shrink-0 transition group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-lg leading-relaxed text-white/70">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* DOWNLOAD */}
      <section id="download" className="bg-brand scroll-mt-20">
        <div className="mx-auto flex max-w-[1000px] flex-col items-center px-8 py-24 text-center">
          <h2 className="text-6xl font-extrabold">{L.downloadTitle}</h2>
          <p className="mt-5 max-w-2xl text-xl text-white/90">{L.downloadSub}</p>
          <a
            href={PLAY_STORE_URL}
            target={PLAY_STORE_URL.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="mt-10 flex items-center gap-4 rounded-2xl border-2 border-white/80 bg-black px-8 py-4 transition hover:scale-105"
          >
            <GooglePlayIcon />
            <span className="text-left leading-tight">
              <span className="block text-xs font-semibold tracking-wide">{L.getItOn}</span>
              <span className="block text-3xl font-semibold">Google Play</span>
            </span>
          </a>
          {!PLAY_STORE_URL.startsWith("http") && <p className="mt-4 text-sm text-white/80">{L.comingSoon}</p>}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-8 py-8 text-sm text-white/50">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-8 w-8 rounded-xl" />
            <span className="font-bold text-white">Zuvo Live</span> · {L.footer}
          </div>
          <span>© Zuvo Live. {L.rights}</span>
        </div>
      </footer>

      {/* Welcome popup */}
      {welcome && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 backdrop-blur-sm" onClick={closeWelcome}>
          <div onClick={(e) => e.stopPropagation()} className="relative w-[440px] rounded-[2rem] border border-white/10 bg-[#15102a] p-8 pt-40">
            <div className="absolute -top-16 left-1/2 flex w-[400px] -translate-x-1/2 -rotate-6 gap-2 rounded-3xl bg-[#1e1540] p-3 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={hosts[1].photo} alt="" className="h-48 w-1/2 rounded-2xl object-cover" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={hosts[4].photo} alt="" className="h-48 w-1/2 rounded-2xl object-cover" />
              <span className="bg-brand absolute bottom-6 right-6 grid h-9 w-9 place-items-center rounded-full"><Play size={16} fill="#fff" /></span>
            </div>
            <button onClick={closeWelcome} aria-label="Close" className="absolute right-5 top-5 text-white/80 hover:text-white">
              <X size={26} />
            </button>
            <p className="flex items-center gap-2 text-sm">
              <span className="h-2 w-2 rounded-full bg-green-400" /> {onlineCount.toLocaleString("en-US")} {L.onlineNow}
            </p>
            <h3 className="mt-3 text-3xl font-extrabold leading-tight">
              {lang === "bn" ? "ফ্রি ১:১ ভিডিও চ্যাট শুরু করুন" : "Start Free 1:1 Video Chat"}
            </h3>
            <p className="mt-3 text-white/70">{L.heroSub}</p>
            <Link href={startHref} onClick={closeWelcome} className="bg-brand glow mt-6 block rounded-full py-4 text-center text-lg font-bold">
              {lang === "bn" ? "এখনই চ্যাট করুন" : "Chat Now"}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-4 py-3.5 text-[15px] font-bold backdrop-blur hover:bg-white/10">
      {icon} {label} <ChevronDown size={16} />
    </button>
  );
}

function GooglePlayIcon() {
  return (
    <svg viewBox="0 0 512 512" className="h-10 w-10" aria-hidden="true">
      <path fill="#00d7fe" d="M48 32 272 256 48 480c-9-5-16-15-16-28V60c0-13 7-23 16-28z" />
      <path fill="#ffce00" d="m346 182-74 74 74 74 84-48c24-14 24-38 0-52z" />
      <path fill="#00f076" d="M48 32c6-3 14-4 22 1l276 149-74 74z" />
      <path fill="#f6264b" d="M48 480 272 256l74 74L70 479c-8 5-16 4-22 1z" />
    </svg>
  );
}
