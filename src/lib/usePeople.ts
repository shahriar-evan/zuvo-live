"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "./auth";
import { profileToHost, type Host } from "./data";
import { avatarFor, supabase, supabaseConfigured, type Profile } from "./supabase";

/** Real signed-up users (except me), online people first. */
export function usePeople(): { people: Host[]; loaded: boolean } {
  const { session, online } = useAuth();
  const [rows, setRows] = useState<Profile[] | null>(null);
  const me = session?.user.id;

  useEffect(() => {
    if (!supabaseConfigured || !me) return;
    supabase()
      .from("profiles")
      .select("*")
      .neq("id", me)
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data }) => setRows((data as Profile[]) ?? []));
  }, [me]);

  const people = useMemo(
    () =>
      (rows ?? [])
        .map((p) => profileToHost(p, avatarFor(p), online.has(p.id)))
        .sort((a, b) => Number(b.status === "online") - Number(a.status === "online")),
    [rows, online],
  );
  return { people, loaded: rows !== null };
}
