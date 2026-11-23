"use client";

import { Heart, Phone, Video, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./ui";

type Props = {
  name: string;
  photo?: string;
  direction: "incoming" | "outgoing";
  note?: string;
  onAccept?: () => void;
  onDecline: () => void;
};

/** Full-screen ringing UI used for both incoming and outgoing calls. */
export function RingScreen({ name, photo, direction, note, onAccept, onDecline }: Props) {
  const { t } = useI18n();
  return (
    <main className="app-bg fixed inset-0 z-50 mx-auto flex max-w-[480px] flex-col items-center overflow-hidden px-6 pb-10 pt-8">
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl" />
      )}
      <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-pink/40 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-violet/50 blur-3xl" />

      <div className="relative z-10 flex w-full flex-1 flex-col items-center">
        <Logo size="lg" />
        <p className="mt-2 text-sm text-white/80">
          {t.videoCall} · {t.tagline}
        </p>

        <div className="relative mt-14">
          <div className="bg-brand glow rounded-full p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={name} className="h-52 w-52 rounded-full border-4 border-[#0b0718] object-cover" />
          </div>
          <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border-2 border-white bg-pink px-4 py-1 text-sm font-bold">
            ● LIVE
          </span>
          <Heart className="absolute -left-14 top-1/2 text-pink" size={34} />
          <Heart className="absolute -right-12 top-1/3 text-pink" size={28} />
        </div>

        <h1 className="mt-10 text-center text-4xl font-extrabold">{name}</h1>
        <p className="mt-2 flex items-center gap-2 text-lg text-white/90">
          <Video size={20} className="text-magenta" /> {note ?? (direction === "outgoing" ? t.calling : t.incomingCall)}
        </p>
        <p className="mt-5 text-center text-lg italic text-white/75">{t.specialLine} 💜</p>

        <div className="flex-1" />

        {direction === "outgoing" ? (
          <button onClick={onDecline} className="flex flex-col items-center gap-2">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-red-500 shadow-lg shadow-red-500/40">
              <Phone size={32} className="rotate-[135deg]" fill="currentColor" />
            </span>
            <span className="font-semibold">{t.cancel}</span>
          </button>
        ) : (
          <div className="flex w-full items-center justify-center gap-16">
            <button onClick={onDecline} className="flex flex-col items-center gap-2">
              <span className="grid h-16 w-16 place-items-center rounded-full border-2 border-white/30 bg-white/10 backdrop-blur">
                <X size={30} />
              </span>
              <span className="font-semibold">{t.decline}</span>
            </button>
            <button onClick={onAccept} className="flex flex-col items-center gap-2">
              <span className="ring-pulse relative grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-pink to-magenta shadow-lg shadow-pink/50">
                <Phone size={36} fill="currentColor" />
              </span>
              <span className="text-lg font-bold">{t.accept}</span>
              <span className="-mt-2 text-sm text-white/70">{t.videoCall}</span>
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
