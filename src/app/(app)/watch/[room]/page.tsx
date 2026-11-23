"use client";

import { Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { CallRoom } from "@/components/CallRoom";

// Viewer page: watch someone's live stream (no camera/mic needed).
function WatchPageInner() {
  const { room } = useParams<{ room: string }>();
  const router = useRouter();
  return <CallRoom room={room} mode="live-viewer" title={room.replace(/^live-/, "")} onLeave={() => router.push("/live")} />;
}

export default function WatchPage() {
  return (
    <Suspense>
      <WatchPageInner />
    </Suspense>
  );
}
