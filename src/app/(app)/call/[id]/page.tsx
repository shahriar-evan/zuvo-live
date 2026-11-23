"use client";

// Demo call with the sample (fake) hosts. Real user-to-user calls live in /c/[callId].
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getHost, partyRooms } from "@/lib/data";
import { CallRoom } from "@/components/CallRoom";
import { RingScreen } from "@/components/RingScreen";

function CallScreen() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const outgoing = search.get("out") === "1";
  const party = partyRooms.find((r) => r.id === id);
  const host = getHost(id);
  const [stage, setStage] = useState<"ring" | "room">(party ? "room" : "ring");

  const name = host?.name ?? party?.title ?? "Zuvo";
  const photo = host?.photo;
  const leave = () => router.back();

  useEffect(() => {
    if (!outgoing || stage !== "ring") return;
    const t = setTimeout(() => setStage("room"), 2500);
    return () => clearTimeout(t);
  }, [outgoing, stage]);

  if (stage === "room") {
    return <CallRoom demo room={`demo-${id}`} mode={party ? "live-host" : "call"} title={name} fallbackPhoto={photo} onLeave={leave} />;
  }
  return (
    <RingScreen
      name={name}
      photo={photo}
      direction={outgoing ? "outgoing" : "incoming"}
      onAccept={() => setStage("room")}
      onDecline={leave}
    />
  );
}

export default function CallPage() {
  return (
    <Suspense>
      <CallScreen />
    </Suspense>
  );
}
