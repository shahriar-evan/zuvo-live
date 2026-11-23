"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Radio, X } from "lucide-react";
import { CallRoom } from "@/components/CallRoom";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import Link from "next/link";

export default function GoLivePage() {
  const { t } = useI18n();
  const router = useRouter();
  const [live, setLive] = useState(false);
  const [title, setTitle] = useState("");
  const { ready, session, profile } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);


  // Camera preview before going live
  useEffect(() => {
    if (live) return;
    let stream: MediaStream | undefined;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "user" }, audio: false })
      .then((s) => {
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => {});
    return () => stream?.getTracks().forEach((tr) => tr.stop());
  }, [live]);

  if (ready && !session) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-muted">{t.loginToContinue}</p>
        <Link href="/login?next=/go-live" className="bg-brand glow rounded-full px-10 py-4 text-lg font-bold">{t.login}</Link>
      </main>
    );
  }

  if (live && session) {
    return (
      <CallRoom room={`live-${session.user.id}`} mode="live-host" title={title || profile?.name || ""} onLeave={() => setLive(false)} />
    );
  }

  return (
    <main className="relative h-dvh overflow-hidden bg-black">
      <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90" />

      <button onClick={() => router.back()} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-black/50">
        <X />
      </button>

      <div className="absolute bottom-0 left-0 right-0 z-10 space-y-4 p-5 pb-10">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.liveTitle}
          maxLength={60}
          className="w-full rounded-2xl border border-white/20 bg-black/50 px-4 py-4 text-lg outline-none backdrop-blur placeholder:text-white/50 focus:border-pink"
        />
        <button onClick={() => setLive(true)} className="bg-brand glow flex w-full items-center justify-center gap-2 rounded-full py-4 text-xl font-extrabold">
          <Radio /> {t.startLive}
        </button>
      </div>
    </main>
  );
}
