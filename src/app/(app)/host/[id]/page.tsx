"use client";

// Sample (demo) host profile.
import { useParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { getHost } from "@/lib/data";
import { ProfileView } from "@/components/ProfileView";

function DemoHost() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const host = getHost(id);
  if (!host) return <div className="p-8">Not found</div>;
  return <ProfileView host={host} chatHref={`/inbox/${host.id}`} onCall={() => router.push(`/call/${host.id}?out=1`)} />;
}

export default function HostPage() {
  return (
    <Suspense>
      <DemoHost />
    </Suspense>
  );
}
