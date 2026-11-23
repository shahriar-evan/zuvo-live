import { RoomServiceClient } from "livekit-server-sdk";
import { NextResponse } from "next/server";

// GET /api/rooms — lists rooms that are currently live (names starting with "live-").
export async function GET() {
  const { LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL } = process.env;
  if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !LIVEKIT_URL) {
    return NextResponse.json({ rooms: [] });
  }
  try {
    const svc = new RoomServiceClient(LIVEKIT_URL.replace(/^wss?/, "https"), LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
    const rooms = await svc.listRooms();
    return NextResponse.json({
      rooms: rooms
        .filter((r) => r.name.startsWith("live-") && r.numParticipants > 0)
        .map((r) => ({ name: r.name, title: r.metadata || r.name, viewers: Math.max(0, r.numParticipants - 1) })),
    });
  } catch {
    return NextResponse.json({ rooms: [] });
  }
}
