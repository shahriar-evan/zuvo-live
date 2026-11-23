"use client";

// Real user's profile — "Video Call" rings them for real.
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { startCall, useAuth } from "@/lib/auth";
import { profileToHost } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { avatarFor, supabase, type Profile } from "@/lib/supabase";
import { ProfileView } from "@/components/ProfileView";

function UserProfile() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useI18n();
  const { session, online } = useAuth();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [calling, setCalling] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    supabase()
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => setProfile((data as Profile) ?? null));
  }, [id]);

  if (profile === undefined) return <p className="p-8 text-center text-muted">{t.connecting}</p>;
  if (profile === null) return <p className="p-8 text-center">Not found</p>;

  const isOnline = online.has(profile.id);
  const host = profileToHost(profile, avatarFor(profile), isOnline);

  const call = async () => {
    if (!session) return router.push(`/login?next=/u/${id}`);
    setCalling(true);
    setError(undefined);
    try {
      const c = await startCall(session.user.id, profile.id);
      router.push(`/c/${c.id}`);
    } catch (e) {
      setError((e as Error).message);
      setCalling(false);
    }
  };

  return (
    <ProfileView
      host={host}
      chatHref={`/inbox/${profile.id}`}
      onCall={call}
      calling={calling}
      note={error ?? (isOnline ? undefined : t.userBusy)}
    />
  );
}

export default function UserPage() {
  return (
    <Suspense>
      <UserProfile />
    </Suspense>
  );
}
