"use client";

// Chat screen. Sample hosts: local-only messages. Real users: saved in Supabase and delivered live.
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ArrowLeft, Gift, Phone, Send } from "lucide-react";
import { conversations, getHost } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { startCall, useAuth } from "@/lib/auth";
import { avatarFor, supabase, type Profile } from "@/lib/supabase";

type Msg = { id: number; me: boolean; text: string };
type Row = { id: number; sender_id: string; receiver_id: string; text: string };

function ChatPageInner() {
  const { id } = useParams<{ id: string }>();
  const demo = getHost(id);
  const router = useRouter();
  const { t } = useI18n();
  const { session, online } = useAuth();
  const me = session?.user.id;
  const [other, setOther] = useState<Profile | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>(
    demo ? [{ id: 1, me: false, text: conversations.find((c) => c.hostId === id)?.last ?? "Hi! 👋" }] : [],
  );
  const [text, setText] = useState("");
  const bottom = useRef<HTMLDivElement>(null);

  // Real user: load profile + history, then listen for new messages.
  useEffect(() => {
    if (demo || !me) return;
    const sb = supabase();
    const toMsg = (r: Row): Msg => ({ id: r.id, me: r.sender_id === me, text: r.text });
    sb.from("profiles").select("*").eq("id", id).single().then(({ data }) => setOther(data as Profile));
    sb.from("messages")
      .select("*")
      .or(`and(sender_id.eq.${me},receiver_id.eq.${id}),and(sender_id.eq.${id},receiver_id.eq.${me})`)
      .order("created_at")
      .limit(200)
      .then(({ data }) => setMsgs(((data as Row[]) ?? []).map(toMsg)));
    const ch = sb
      .channel(`chat-${me}-${id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `receiver_id=eq.${me}` }, (p) => {
        const r = p.new as Row;
        if (r.sender_id === id) setMsgs((m) => [...m, toMsg(r)]);
      })
      .subscribe();
    return () => {
      sb.removeChannel(ch);
    };
  }, [demo, me, id]);

  useEffect(() => bottom.current?.scrollIntoView({ behavior: "smooth" }), [msgs]);

  const name = demo?.name ?? other?.name ?? "...";
  const photo = demo?.photo ?? (other ? avatarFor(other) : undefined);
  const isOnline = demo ? demo.status === "online" : online.has(id);
  const profileHref = demo ? `/host/${id}` : `/u/${id}`;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    if (demo || !me) return setMsgs((m) => [...m, { id: Date.now(), me: true, text: body }]);
    const { data } = await supabase().from("messages").insert({ sender_id: me, receiver_id: id, text: body }).select().single();
    if (data) setMsgs((m) => [...m, { id: (data as Row).id, me: true, text: body }]);
  };

  const call = async () => {
    if (demo) return router.push(`/call/${id}?out=1`);
    if (!me) return router.push(`/login?next=/inbox/${id}`);
    const c = await startCall(me, id);
    router.push(`/c/${c.id}`);
  };

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 border-b border-line bg-surface/80 px-3 py-3 backdrop-blur">
        <button onClick={() => router.back()} aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface-2">
          <ArrowLeft />
        </button>
        <Link href={profileHref} className="flex flex-1 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" className="h-11 w-11 rounded-full object-cover" />
          <div>
            <div className="font-bold">{name}</div>
            <div className={`text-xs ${isOnline ? "text-green-400" : "text-muted"}`}>● {isOnline ? t.online : t.offline}</div>
          </div>
        </Link>
        <button onClick={call} className="bg-brand glow grid h-11 w-11 place-items-center rounded-full" aria-label={t.videoCall}>
          <Phone size={20} fill="currentColor" />
        </button>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {msgs.map((m) => (
          <div key={m.id} className={`flex ${m.me ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[75%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 ${m.me ? "bg-brand rounded-br-sm" : "rounded-bl-sm bg-surface-2"}`}>{m.text}</div>
          </div>
        ))}
        <div ref={bottom} />
      </div>

      <form onSubmit={send} className="flex items-center gap-2 border-t border-line bg-surface/80 p-3">
        <button type="button" className="grid h-11 w-11 place-items-center rounded-full bg-amber-400 text-black" aria-label={t.gifts}>
          <Gift size={20} />
        </button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.typeMessage}
          maxLength={2000}
          className="flex-1 rounded-full border border-line bg-bg px-4 py-3 outline-none focus:border-pink"
        />
        <button className="bg-brand grid h-11 w-11 place-items-center rounded-full" aria-label={t.send}>
          <Send size={18} />
        </button>
      </form>
    </main>
  );
}

export default function ChatPage() {
  return (
    <Suspense>
      <ChatPageInner />
    </Suspense>
  );
}
