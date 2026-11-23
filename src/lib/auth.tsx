"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, supabaseConfigured, type Call, type Profile } from "./supabase";

type AuthCtx = {
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  /** ids of users that have the app open right now */
  online: Set<string>;
  /** a call ringing for me right now */
  incoming: Call | null;
  clearIncoming: () => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!supabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [online, setOnline] = useState<Set<string>>(new Set());
  const [incoming, setIncoming] = useState<Call | null>(null);
  const userId = session?.user.id;

  // Session
  useEffect(() => {
    if (!supabaseConfigured) return;
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!userId) return setProfile(null);
    const { data } = await supabase().from("profiles").select("*").eq("id", userId).single();
    setProfile((data as Profile) ?? null);
  }, [userId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load profile when the user changes
    refreshProfile();
  }, [refreshProfile]);

  // Presence: everyone who is logged in joins the "online" channel.
  useEffect(() => {
    if (!userId) return;
    const ch = supabase().channel("online", { config: { presence: { key: userId } } });
    ch.on("presence", { event: "sync" }, () => setOnline(new Set(Object.keys(ch.presenceState()))))
      .subscribe((status) => {
        if (status === "SUBSCRIBED") ch.track({ at: Date.now() });
      });
    return () => {
      supabase().removeChannel(ch);
    };
  }, [userId]);

  // Incoming calls: listen for new "ringing" rows where I am the callee.
  useEffect(() => {
    if (!userId) return;
    const sb = supabase();
    const ch = sb
      .channel(`calls-for-${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "calls", filter: `callee_id=eq.${userId}` },
        (payload) => {
          const call = payload.new as Call;
          if (call.status === "ringing") setIncoming(call);
          else setIncoming((cur) => (cur?.id === call.id ? null : cur));
        },
      )
      .subscribe();
    return () => {
      sb.removeChannel(ch);
    };
  }, [userId]);

  const signOut = async () => {
    await supabase().auth.signOut();
    setProfile(null);
  };

  return (
    <Ctx.Provider
      value={{ ready, session, profile, online, incoming, clearIncoming: () => setIncoming(null), refreshProfile, signOut }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}

/** Start a call to another user; returns the new call row. */
export async function startCall(myId: string, calleeId: string) {
  const { data, error } = await supabase()
    .from("calls")
    .insert({ caller_id: myId, callee_id: calleeId })
    .select()
    .single();
  if (error) throw error;
  return data as Call;
}

export async function setCallStatus(id: string, status: Call["status"]) {
  const patch: Record<string, unknown> = { status };
  if (status === "accepted") patch.started_at = new Date().toISOString();
  if (["ended", "declined", "missed", "cancelled"].includes(status)) patch.ended_at = new Date().toISOString();
  await supabase().from("calls").update(patch).eq("id", id);
}
