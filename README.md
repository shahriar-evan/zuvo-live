# Zuvo Live

Live streaming + 1-on-1 video call app (web, mobile-first). Next.js 16, Tailwind 4, LiveKit.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

## Real video calls (LiveKit)

1. Create a free project at https://cloud.livekit.io
2. Copy `.env.example` to `.env.local` and fill in `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
3. Restart `npm run dev`

Without keys the app runs in **demo mode** (your own camera only).

Test a real call: open `/call/<hostId>` in two browsers/phones and press Accept in both — they join the same room.
Test live: one device opens **+ (Go Live)**, another opens the **Live** tab and taps the stream.

## Screens

| Route | Screen |
|---|---|
| `/` | Home: Hot / Live / Party / Match tabs |
| `/live` | Live list (real LiveKit streams + hosts) |
| `/host/[id]` | Host profile with Video Call button |
| `/call/[id]` | Incoming/outgoing call → video room |
| `/go-live` | Camera preview → start your own live |
| `/watch/[room]` | Watch someone's live with comments + hearts |
| `/inbox`, `/inbox/[id]` | Messages and chat |
| `/me` | Profile, coins, language |

## Languages

English is the default. Switch with the globe button (English / বাংলা / हिन्दी).
Add or edit text in `src/lib/i18n.tsx`.

## Next steps

- Login (Clerk / Supabase Auth) and a real database for users, hosts, messages
- Coins & payments (bKash / SSLCommerz / Stripe) and per-minute call billing
- Push notifications for incoming calls
- Mobile app: wrap with Capacitor, or build React Native with the LiveKit RN SDK
