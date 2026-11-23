"use client";

// Real call between two logged-in users.
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { setCallStatus, useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { avatarFor, supabase, type Call, type Profile } from "@/lib/supabase";
import { CallRoom } from "@/components/CallRoom";
import { RingScreen } from "@/components/RingScreen";

const RING_TIMEOUT_MS = 30_000;

function RealCall() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useI18n();
  const { session } = useAuth();
  const me = session?.user.id;
  const [call, setCall] = useState<Call | null>(null);
  const [other, setOther] = useState<Profile | null>(null);

  // Load the call and follow its status live.
  useEffect(() => {
    if (!me) return;
    const sb = supabase();
    sb.from("calls")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => setCall(data as Call));
    const ch = sb
      .channel(`call-${id}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "calls", filter: `id=eq.${id}` }, (p) =>
        setCall(p.new as Call),
      )
      .subscribe();
    return () => {
      sb.removeChannel(ch);
    };
  }, [id, me]);

  useEffect(() => {
    if (!call || !me) return;
    const otherId = call.caller_id === me ? call.callee_id : call.caller_id;
    supabase()
      .from("profiles")
      .select("*")
      .eq("id", otherId)
      .single()
      .then(({ data }) => setOther(data as Profile));
  }, [call?.caller_id, call?.callee_id, me]); // eslint-disable-line react-hooks/exhaustive-deps

  const isCaller = call?.caller_id === me;

  // Caller gives up after 30s without an answer.
  useEffect(() => {
    if (!call || call.status !== "ringing" || !isCaller) return;
    const left = RING_TIMEOUT_MS - (Date.now() - new Date(call.created_at).getTime());
    const timer = setTimeout(() => setCallStatus(call.id, "missed"), Math.max(0, left));
    return () => clearTimeout(timer);
  }, [call, isCaller]);

  // Go back shortly after the call is over.
  const over = call && ["declined", "missed", "cancelled", "ended"].includes(call.status);
  useEffect(() => {
    if (!over) return;
    const timer = setTimeout(() => router.replace("/app"), 1800);
    return () => clearTimeout(timer);
  }, [over, router]);

  if (!session) return <p className="p-8 text-center">{t.loginToContinue}</p>;
  if (!call) return <p className="p-8 text-center text-muted">{t.connecting}</p>;

  const name = other?.name ?? "...";
  const photo = other ? avatarFor(other) : undefined;

  if (call.status === "accepted") {
    return (
      <CallRoom
        room={call.room}
        mode="call"
        title={name}
        fallbackPhoto={photo}
        onLeave={() => {
          setCallStatus(call.id, "ended");
          router.replace("/app");
        }}
      />
    );
  }

  const note =
    call.status === "declined"
      ? t.callDeclined
      : call.status === "missed"
        ? t.noAnswer
        : call.status === "ended" || call.status === "cancelled"
          ? t.callEnded
          : undefined;

  return (
    <RingScreen
      name={name}
      photo={photo}
      direction={isCaller ? "outgoing" : "incoming"}
      note={note}
      onAccept={() => setCallStatus(call.id, "accepted")}
      onDecline={() => setCallStatus(call.id, isCaller ? "cancelled" : "declined")}
    />
  );
}

export default function RealCallPage() {
  return (
    <Suspense>
      <RealCall />
    </Suspense>
  );
}
