"use client";

import { useEffect, useRef, useState } from "react";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  VideoTrack,
  useChat,
  useLocalParticipant,
  useTracks,
  isTrackReference,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import { Mic, MicOff, PhoneOff, Video, VideoOff, Send, Heart, Eye, Gift, Info } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { supabase, supabaseConfigured } from "@/lib/supabase";

export type RoomMode = "call" | "live-host" | "live-viewer";

type Props = {
  room: string;
  mode: RoomMode;
  title: string;
  fallbackPhoto?: string;
  onLeave: () => void;
  /** Force the local-camera demo (used for the sample hosts). */
  demo?: boolean;
};

/**
 * Video room. Uses LiveKit when /api/token is configured,
 * otherwise falls back to a local-camera demo so the UI can still be tried.
 */
export function CallRoom({ room, mode, title, fallbackPhoto, onLeave, demo: forceDemo }: Props) {
  const [conn, setConn] = useState<{ token: string; url: string } | null>(null);
  const [demo, setDemo] = useState(false);
  const [mediaBlocked, setMediaBlocked] = useState(false);

  useEffect(() => {
    if (forceDemo) return;
    (async () => {
      // The server checks who we are from the login token and whether we may join this room.
      const token = supabaseConfigured ? (await supabase().auth.getSession()).data.session?.access_token : undefined;
      const q = new URLSearchParams({ room, publish: mode === "live-viewer" ? "0" : "1" });
      const r = await fetch(`/api/token?${q}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (r.ok) setConn(await r.json());
      else setDemo(true);
    })().catch(() => setDemo(true));
  }, [room, mode, forceDemo]);

  if (demo || forceDemo) return <DemoRoom mode={mode} title={title} fallbackPhoto={fallbackPhoto} onLeave={onLeave} />;
  if (!conn) return <Connecting photo={fallbackPhoto} />;

  return (
    <LiveKitRoom
      serverUrl={conn.url}
      token={conn.token}
      connect
      video={mode !== "live-viewer"}
      audio={mode !== "live-viewer"}
      onDisconnected={onLeave}
      // Camera/mic blocked by the browser or macOS: keep the call going and show a notice instead of crashing.
      onMediaDeviceFailure={() => setMediaBlocked(true)}
      onError={(e) => {
        if (e.name === "NotAllowedError" || /permission/i.test(e.message)) setMediaBlocked(true);
        else console.error(e);
      }}
      className="relative h-dvh w-full bg-black"
    >
      <LiveStage mode={mode} title={title} fallbackPhoto={fallbackPhoto} onLeave={onLeave} />
      {mediaBlocked && <MediaBlockedNotice />}
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

function MediaBlockedNotice() {
  const { t } = useI18n();
  return (
    <div className="absolute left-3 right-3 top-20 z-30 flex items-start gap-2 rounded-xl bg-red-500/90 px-3 py-2 text-xs font-medium">
      <Info size={14} className="mt-0.5 shrink-0" /> {t.mediaBlocked}
    </div>
  );
}

function Connecting({ photo }: { photo?: string }) {
  const { t } = useI18n();
  return (
    <div className="relative grid h-dvh place-items-center">
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 blur-xl" />
      )}
      <div className="relative text-lg font-semibold">{t.connecting}</div>
    </div>
  );
}

function LiveStage({ mode, title, fallbackPhoto, onLeave }: Omit<Props, "room">) {
  const tracks = useTracks([Track.Source.Camera], { onlySubscribed: false });
  const remote = tracks.find((tr) => !tr.participant.isLocal && isTrackReference(tr));
  const local = tracks.find((tr) => tr.participant.isLocal && isTrackReference(tr));
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled } = useLocalParticipant();
  const { chatMessages, send } = useChat();

  // Host sees self full screen; caller/viewer sees the other person.
  const main = mode === "live-host" ? local : remote;
  const pip = mode === "call" ? local : undefined;

  return (
    <StageLayout
      mode={mode}
      title={title}
      main={main && isTrackReference(main) ? <VideoTrack trackRef={main} className="h-full w-full object-cover" /> : null}
      pip={pip && isTrackReference(pip) ? <VideoTrack trackRef={pip} className="h-full w-full object-cover" /> : null}
      fallbackPhoto={fallbackPhoto}
      mic={isMicrophoneEnabled}
      cam={isCameraEnabled}
      toggleMic={() => localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled).catch(() => {})}
      toggleCam={() => localParticipant.setCameraEnabled(!isCameraEnabled).catch(() => {})}
      comments={chatMessages.map((m) => ({ id: m.id, name: m.from?.name || "Guest", text: m.message }))}
      sendComment={(txt) => send(txt)}
      onLeave={onLeave}
    />
  );
}

function DemoRoom({ mode, title, fallbackPhoto, onLeave }: Omit<Props, "room">) {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [comments, setComments] = useState<{ id: string; name: string; text: string }[]>([]);

  useEffect(() => {
    if (mode === "live-viewer") return;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "user" }, audio: true })
      .then((s) => {
        streamRef.current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => setCam(false));
    return () => streamRef.current?.getTracks().forEach((tr) => tr.stop());
  }, [mode]);

  const toggle = (kind: "audio" | "video") => {
    const next = kind === "audio" ? !mic : !cam;
    streamRef.current?.getTracks().filter((tr) => tr.kind === kind).forEach((tr) => (tr.enabled = next));
    if (kind === "audio") setMic(next);
    else setCam(next);
  };

  const self = <video ref={videoRef} autoPlay playsInline muted className="h-full w-full -scale-x-100 object-cover" />;

  return (
    <div className="relative h-dvh">
      <StageLayout
        mode={mode}
        title={title}
        main={mode === "live-host" ? self : null}
        pip={mode === "call" ? self : null}
        fallbackPhoto={fallbackPhoto}
        mic={mic}
        cam={cam}
        toggleMic={() => toggle("audio")}
        toggleCam={() => toggle("video")}
        comments={comments}
        sendComment={(text) => setComments((c) => [...c, { id: String(Date.now()), name: "You", text }])}
        onLeave={onLeave}
      />
      <div className="absolute left-3 right-3 top-20 z-30 flex items-center gap-2 rounded-xl bg-amber-500/90 px-3 py-2 text-xs font-medium text-black">
        <Info size={14} /> {t.demoMode}
      </div>
    </div>
  );
}

type StageProps = {
  mode: RoomMode;
  title: string;
  main: React.ReactNode;
  pip: React.ReactNode;
  fallbackPhoto?: string;
  mic: boolean;
  cam: boolean;
  toggleMic: () => void;
  toggleCam: () => void;
  comments: { id: string; name: string; text: string }[];
  sendComment: (t: string) => void;
  onLeave: () => void;
};

function StageLayout(p: StageProps) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [hearts, setHearts] = useState<number[]>([]);
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const time = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

  const heart = () => {
    const k = Date.now();
    setHearts((h) => [...h, k]);
    setTimeout(() => setHearts((h) => h.filter((x) => x !== k)), 2400);
  };

  const isLive = p.mode !== "call";

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black">
      {/* Main video */}
      <div className="absolute inset-0">
        {p.main ?? (
          <>
            {p.fallbackPhoto && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.fallbackPhoto} alt="" className="h-full w-full object-cover" />
            )}
            <div className="absolute inset-0 grid place-items-center bg-black/40">
              <span className="rounded-full bg-black/60 px-4 py-2 text-sm">
                {p.mode === "live-host" ? t.connecting : t.waitingFor.replace("{name}", p.title)}
              </span>
            </div>
          </>
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />

      {/* Top bar */}
      <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between p-4">
        <div className="flex items-center gap-2 rounded-full bg-black/50 py-1 pl-1 pr-4 backdrop-blur">
          {p.fallbackPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.fallbackPhoto} alt="" className="h-9 w-9 rounded-full object-cover" />
          )}
          <div className="leading-tight">
            <div className="text-sm font-bold">{p.title}</div>
            <div className="text-[11px] text-white/70">{time}</div>
          </div>
        </div>
        {isLive && (
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-pink px-3 py-1 text-xs font-bold">● LIVE</span>
            <span className="flex items-center gap-1 rounded-full bg-black/50 px-3 py-1 text-xs">
              <Eye size={13} /> {p.comments.length + 1}
            </span>
          </div>
        )}
      </div>

      {/* Picture-in-picture (self) */}
      {p.pip && (
        <div className="card-border absolute right-4 top-20 z-20 h-44 w-32 overflow-hidden rounded-2xl bg-surface shadow-xl">
          {p.cam ? p.pip : <div className="grid h-full place-items-center text-muted"><VideoOff /></div>}
        </div>
      )}

      {/* Floating hearts */}
      <div className="pointer-events-none absolute bottom-40 right-8 z-20">
        {hearts.map((k) => (
          <Heart key={k} size={30} fill="#ff2e88" className="float-heart absolute text-pink" />
        ))}
      </div>

      {/* Comments (live) */}
      {isLive && (
        <div className="no-scrollbar absolute bottom-36 left-3 z-20 flex max-h-56 w-3/4 flex-col justify-end gap-1.5 overflow-y-auto">
          {p.comments.slice(-30).map((c) => (
            <div key={c.id} className="w-fit max-w-full rounded-2xl bg-black/45 px-3 py-1.5 text-sm backdrop-blur">
              <span className="font-semibold text-pink">{c.name}: </span>
              {c.text}
            </div>
          ))}
        </div>
      )}

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 z-20 space-y-3 p-4 pb-6">
        {isLive && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim()) p.sendComment(text.trim());
              setText("");
            }}
            className="flex items-center gap-2"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.comment}
              className="flex-1 rounded-full border border-white/15 bg-black/50 px-4 py-3 text-sm outline-none backdrop-blur placeholder:text-white/50 focus:border-pink"
            />
            <button className="bg-brand grid h-11 w-11 place-items-center rounded-full" aria-label={t.send}>
              <Send size={18} />
            </button>
            <button type="button" className="grid h-11 w-11 place-items-center rounded-full bg-amber-400 text-black" aria-label={t.gifts}>
              <Gift size={20} />
            </button>
            <button type="button" onClick={heart} className="grid h-11 w-11 place-items-center rounded-full bg-pink" aria-label="Like">
              <Heart size={20} fill="#fff" />
            </button>
          </form>
        )}

        <div className="flex items-center justify-center gap-5">
          {p.mode !== "live-viewer" && (
            <>
              <CtrlBtn on={p.mic} onClick={p.toggleMic} label={p.mic ? t.mute : t.unmute} icon={p.mic ? <Mic /> : <MicOff />} />
              <CtrlBtn on={p.cam} onClick={p.toggleCam} label={p.cam ? t.camOff : t.camOn} icon={p.cam ? <Video /> : <VideoOff />} />
            </>
          )}
          <button onClick={p.onLeave} className="flex flex-col items-center gap-1 text-xs">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-red-500 shadow-lg shadow-red-500/40">
              <PhoneOff size={26} />
            </span>
            {p.mode === "live-host" ? t.endLive : t.endCall}
          </button>
          {!isLive && (
            <button onClick={heart} className="flex flex-col items-center gap-1 text-xs">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-pink/80">
                <Heart fill="#fff" />
              </span>
              Like
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CtrlBtn({ on, onClick, label, icon }: { on: boolean; onClick: () => void; label: string; icon: React.ReactNode }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1 text-xs">
      <span className={`grid h-14 w-14 place-items-center rounded-full backdrop-blur ${on ? "bg-white/20" : "bg-white text-black"}`}>{icon}</span>
      {label}
    </button>
  );
}
