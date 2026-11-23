"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { LANGUAGES, useI18n, type Lang } from "@/lib/i18n";

const KEY = "zuvo-lang-chosen";

/** After logging in for the first time, ask which language to use (English pre-selected). */
export function LanguagePicker() {
  const { session } = useAuth();
  const { lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Lang>("en");

  useEffect(() => {
    if (session && !localStorage.getItem(KEY)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- show once after login
      setChoice(lang);
      setOpen(true);
    }
  }, [session]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  const done = () => {
    setLang(choice);
    localStorage.setItem(KEY, "1");
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#15102a] p-7">
        <h2 className="text-3xl font-extrabold">
          {choice === "bn" ? "আপনার ভাষা বেছে নিন" : choice === "hi" ? "अपनी भाषा चुनें" : "Choose your language"}
        </h2>
        <p className="mt-2 text-white/65">
          {choice === "bn" ? "পরে প্রোফাইল থেকে যেকোনো সময় বদলাতে পারবেন।" : "You can change it any time from your profile."}
        </p>
        <div className="mt-6 space-y-2">
          {LANGUAGES.map((l) => (
            <label
              key={l.code}
              className={`flex cursor-pointer items-center gap-4 rounded-2xl border px-5 py-4 text-lg ${
                choice === l.code ? "border-pink bg-pink/10" : "border-white/10 hover:bg-white/5"
              }`}
            >
              <input type="radio" name="lang" checked={choice === l.code} onChange={() => setChoice(l.code)} className="h-5 w-5 accent-pink-500" />
              <span className="font-semibold">{l.native}</span>
              <span className="text-white/50">{l.label}</span>
            </label>
          ))}
        </div>
        <button onClick={done} className="bg-brand glow mt-6 w-full rounded-full py-4 text-lg font-bold">
          {choice === "bn" ? "পরবর্তী" : choice === "hi" ? "आगे" : "Next"}
        </button>
      </div>
    </div>
  );
}
