"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type Profile = {
  id: string;
  name: string;
  avatar_url: string | null;
  city: string | null;
  country: string | null;
  bio: string | null;
  is_host: boolean;
  price_per_min: number;
  coins: number;
};

export type Call = {
  id: string;
  caller_id: string;
  callee_id: string;
  status: "ringing" | "accepted" | "declined" | "missed" | "cancelled" | "ended";
  room: string;
  created_at: string;
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;
export function supabase() {
  if (!supabaseConfigured) throw new Error("Supabase is not configured");
  if (!client) client = createClient(url!, key!);
  return client;
}

/** Avatar for users without a photo: initials on the brand gradient. */
export function avatarFor(p: Pick<Profile, "name" | "avatar_url">) {
  if (p.avatar_url) return p.avatar_url;
  const letter = encodeURIComponent((p.name || "?").trim().charAt(0).toUpperCase());
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23ff2e88'/><stop offset='1' stop-color='%238b3dff'/></linearGradient></defs><rect width='100' height='100' fill='url(%23g)'/><text x='50' y='64' font-size='46' font-family='Arial' font-weight='700' fill='white' text-anchor='middle'>${letter}</text></svg>`;
}
