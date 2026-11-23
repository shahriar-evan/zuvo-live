import { AccessToken } from "livekit-server-sdk";
import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

// GET /api/token?room=...&publish=1   (header: Authorization: Bearer <supabase access token>)
// Returns a LiveKit token only if the logged-in user is allowed in that room:
//   call-*  -> user must be the caller or callee of an accepted call with that room
//   live-*  -> anyone logged in may watch; only the owner (live-<their id>) may publish
export async function GET(req: NextRequest) {
  const { LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } = process.env;
  if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !LIVEKIT_URL) {
    return NextResponse.json({ error: "LiveKit is not configured" }, { status: 503 });
  }
  if (!NEXT_PUBLIC_SUPABASE_URL || !NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const jwt = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!jwt) return NextResponse.json({ error: "Login required" }, { status: 401 });

  // Client acting as the user, so database row-level security applies.
  const sb = createClient(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
    auth: { persistSession: false },
  });
  const { data: userData, error: userErr } = await sb.auth.getUser(jwt);
  if (userErr || !userData.user) return NextResponse.json({ error: "Invalid login" }, { status: 401 });
  const user = userData.user;

  const room = req.nextUrl.searchParams.get("room") ?? "";
  if (!/^[\w-]{1,80}$/.test(room)) return NextResponse.json({ error: "Bad room" }, { status: 400 });
  let canPublish = req.nextUrl.searchParams.get("publish") !== "0";

  if (room.startsWith("call-")) {
    const { data: call } = await sb.from("calls").select("status").eq("room", room).maybeSingle();
    if (!call || call.status !== "accepted") {
      return NextResponse.json({ error: "Not part of this call" }, { status: 403 });
    }
  } else if (room.startsWith("live-")) {
    if (room !== `live-${user.id}`) canPublish = false;
  } else {
    return NextResponse.json({ error: "Unknown room" }, { status: 403 });
  }

  const { data: profile } = await sb.from("profiles").select("name").eq("id", user.id).maybeSingle();

  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity: user.id,
    name: profile?.name ?? "User",
    ttl: "2h",
  });
  at.addGrant({ room, roomJoin: true, canPublish, canSubscribe: true, canPublishData: true });

  return NextResponse.json({ token: await at.toJwt(), url: LIVEKIT_URL });
}
