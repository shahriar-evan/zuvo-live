"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { setCallStatus, useAuth } from "@/lib/auth";
import { avatarFor, supabase, type Profile } from "@/lib/supabase";
import { RingScreen } from "./RingScreen";

/** Shows the incoming-call screen anywhere in the app when someone calls me. */
export function IncomingCall() {
  const { incoming, clearIncoming } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [caller, setCaller] = useState<Profile | null>(null);
  const audioCtx = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!incoming) return;
    supabase()
      .from("profiles")
      .select("*")
      .eq("id", incoming.caller_id)
      .single()
      .then(({ data }) => setCaller(data as Profile));
  }, [incoming]);

  // Simple ringtone (two beeps every 2s) — no audio file needed.
  useEffect(() => {
    if (!incoming) return;
    const ring = () => {
      try {
        audioCtx.current ??= new AudioContext();
        const ctx = audioCtx.current;
        [0, 0.35].forEach((offset) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.frequency.value = 880;
          g.gain.setValueAtTime(0.15, ctx.currentTime + offset);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.3);
          o.connect(g).connect(ctx.destination);
          o.start(ctx.currentTime + offset);
          o.stop(ctx.currentTime + offset + 0.3);
        });
      } catch {
        /* browsers may block sound until the user has clicked the page */
      }
    };
    ring();
    const id = setInterval(ring, 2000);
    return () => clearInterval(id);
  }, [incoming]);

  if (!incoming || path === `/c/${incoming.id}`) return null;

  return (
    <RingScreen
      name={caller?.name ?? "..."}
      photo={caller ? avatarFor(caller) : undefined}
      direction="incoming"
      onAccept={async () => {
        await setCallStatus(incoming.id, "accepted");
        clearIncoming();
        router.push(`/c/${incoming.id}`);
      }}
      onDecline={async () => {
        await setCallStatus(incoming.id, "declined");
        clearIncoming();
      }}
    />
  );
}
