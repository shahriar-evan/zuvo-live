"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Logo, LangSwitch } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { supabase, supabaseConfigured } from "@/lib/supabase";

function LoginForm() {
  const { t } = useI18n();
  const { session } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next") || "/app";
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (session) router.replace(next.startsWith("/") ? next : "/app");
  }, [session, next, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const sb = supabase();
    const res =
      mode === "signup"
        ? await sb.auth.signUp({ email, password, options: { data: { name: name.trim() || email.split("@")[0] } } })
        : await sb.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (res.error) return setMsg({ ok: false, text: res.error.message });
    if (mode === "signup" && !res.data.session) setMsg({ ok: true, text: t.checkEmail });
  };

  if (!supabaseConfigured) {
    return <p className="p-8 text-center text-muted">Supabase is not configured yet (.env.local).</p>;
  }

  return (
    <main className="flex min-h-dvh flex-col px-6 pb-10 pt-6">
      <div className="flex justify-end">
        <LangSwitch />
      </div>
      <div className="mt-10 flex flex-col items-center text-center">
        <Logo size="lg" />
        <p className="mt-4 text-muted">{t.loginToContinue}</p>
      </div>

      <form onSubmit={submit} className="mt-10 space-y-3">
        {mode === "signup" && (
          <Field value={name} onChange={setName} placeholder={t.yourName} autoComplete="name" />
        )}
        <Field value={email} onChange={setEmail} placeholder={t.email} type="email" autoComplete="email" required />
        <Field
          value={password}
          onChange={setPassword}
          placeholder={t.password}
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          required
          minLength={6}
        />
        {msg && (
          <p className={`rounded-xl px-4 py-3 text-sm ${msg.ok ? "bg-green-500/15 text-green-300" : "bg-red-500/15 text-red-300"}`}>{msg.text}</p>
        )}
        <button disabled={busy} className="bg-brand glow w-full rounded-full py-4 text-lg font-bold disabled:opacity-60">
          {busy ? "..." : mode === "login" ? t.login : t.signup}
        </button>
      </form>

      <button
        onClick={() => {
          setMode(mode === "login" ? "signup" : "login");
          setMsg(null);
        }}
        className="mt-6 text-center text-sm text-violet-300"
      >
        {mode === "login" ? t.noAccount : t.haveAccount}
      </button>
    </main>
  );
}

function Field(props: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
}) {
  const { onChange, ...rest } = props;
  return (
    <input
      {...rest}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-2xl border border-line bg-surface px-4 py-4 outline-none placeholder:text-muted focus:border-pink"
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
