"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "bn", label: "Bangla", native: "বাংলা" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
] as const;

export type Lang = (typeof LANGUAGES)[number]["code"];

const en = {
  tagline: "Go live · Meet real · Be you",
  hot: "Hot",
  live: "Live",
  party: "Party",
  match: "Match",
  online: "Online",
  offline: "Offline",
  busy: "Busy",
  home: "Home",
  inbox: "Inbox",
  profile: "Profile",
  search: "Search people or ID",
  videoCall: "Video Call",
  perMin: "/min",
  sayHi: "Hi",
  closeFriends: "Close Friends",
  viewAll: "View All",
  waiting: "Waiting for someone...",
  active: "Active",
  incomingCall: "Incoming Video Call...",
  calling: "Calling...",
  specialLine: "Your next conversation could be special...",
  accept: "Accept",
  decline: "Decline",
  cancel: "Cancel",
  endCall: "End",
  mute: "Mute",
  unmute: "Unmute",
  camOff: "Camera off",
  camOn: "Camera on",
  flip: "Flip",
  messages: "Messages",
  friends: "Friends",
  justNow: "Just now",
  typeMessage: "Type a message...",
  send: "Send",
  goLive: "Go Live",
  startLive: "Start Live",
  liveTitle: "Add a title for your live",
  endLive: "End Live",
  viewers: "viewers",
  coins: "Coins",
  recharge: "Recharge",
  level: "Level",
  followers: "Followers",
  following: "Following",
  settings: "Settings",
  language: "Language",
  editProfile: "Edit Profile",
  wallet: "Wallet",
  logout: "Log out",
  demoMode: "Demo mode — add LiveKit keys in .env.local for real calls",
  connecting: "Connecting...",
  watching: "Watching",
  comment: "Say something...",
  partyRooms: "Party Rooms",
  join: "Join",
  findMatch: "Find a Match",
  matchDesc: "Get connected with someone new in seconds",
  startMatching: "Start Matching",
  nearby: "Nearby",
  gifts: "Gifts",
  follow: "Follow",
  login: "Log in",
  signup: "Sign up",
  email: "Email",
  password: "Password",
  yourName: "Your name",
  noAccount: "New here? Create an account",
  haveAccount: "Already have an account? Log in",
  loginToContinue: "Log in to call, chat and go live",
  checkEmail: "Check your email to confirm your account, then log in.",
  people: "People",
  demoHosts: "Sample profiles (demo)",
  noPeople: "No one else has joined yet. Invite a friend to sign up!",
  callDeclined: "Call declined",
  noAnswer: "No answer",
  callEnded: "Call ended",
  userBusy: "Offline — they may not get your call",
  becomeHost: "I'm a host (accept paid calls)",
  save: "Save",
  saved: "Saved",
  city: "City",
  waitingFor: "Waiting for {name} to join...",
  mediaBlocked: "Camera/mic is blocked. Click the icon left of the address bar → allow Camera & Microphone, then reload.",
};

export type Dict = typeof en;

const bn: Dict = {
  tagline: "লাইভে আসো · নতুন বন্ধু · নিজের মতো থাকো",
  hot: "হট",
  live: "লাইভ",
  party: "পার্টি",
  match: "ম্যাচ",
  online: "অনলাইন",
  offline: "অফলাইন",
  busy: "ব্যস্ত",
  home: "হোম",
  inbox: "ইনবক্স",
  profile: "প্রোফাইল",
  search: "নাম বা আইডি খুঁজুন",
  videoCall: "ভিডিও কল",
  perMin: "/মিনিট",
  sayHi: "হাই",
  closeFriends: "কাছের বন্ধু",
  viewAll: "সব দেখুন",
  waiting: "কারো অপেক্ষায়...",
  active: "সক্রিয়",
  incomingCall: "ভিডিও কল আসছে...",
  calling: "কল করা হচ্ছে...",
  specialLine: "তোমার পরের কথাটা হয়তো বিশেষ হবে...",
  accept: "গ্রহণ",
  decline: "বাতিল",
  cancel: "বাতিল",
  endCall: "শেষ",
  mute: "মিউট",
  unmute: "আনমিউট",
  camOff: "ক্যামেরা বন্ধ",
  camOn: "ক্যামেরা চালু",
  flip: "ঘোরাও",
  messages: "মেসেজ",
  friends: "বন্ধু",
  justNow: "এইমাত্র",
  typeMessage: "মেসেজ লিখুন...",
  send: "পাঠান",
  goLive: "লাইভে যান",
  startLive: "লাইভ শুরু",
  liveTitle: "লাইভের একটা টাইটেল দিন",
  endLive: "লাইভ শেষ",
  viewers: "দর্শক",
  coins: "কয়েন",
  recharge: "রিচার্জ",
  level: "লেভেল",
  followers: "ফলোয়ার",
  following: "ফলোয়িং",
  settings: "সেটিংস",
  language: "ভাষা",
  editProfile: "প্রোফাইল এডিট",
  wallet: "ওয়ালেট",
  logout: "লগ আউট",
  demoMode: "ডেমো মোড — আসল কলের জন্য .env.local এ LiveKit key দিন",
  connecting: "কানেক্ট হচ্ছে...",
  watching: "দেখছে",
  comment: "কিছু বলুন...",
  partyRooms: "পার্টি রুম",
  join: "যোগ দিন",
  findMatch: "ম্যাচ খুঁজুন",
  matchDesc: "কয়েক সেকেন্ডে নতুন কারো সাথে কানেক্ট হোন",
  startMatching: "ম্যাচিং শুরু",
  nearby: "কাছাকাছি",
  gifts: "গিফট",
  follow: "ফলো",
  login: "লগ ইন",
  signup: "সাইন আপ",
  email: "ইমেইল",
  password: "পাসওয়ার্ড",
  yourName: "আপনার নাম",
  noAccount: "নতুন? অ্যাকাউন্ট খুলুন",
  haveAccount: "অ্যাকাউন্ট আছে? লগ ইন করুন",
  loginToContinue: "কল, চ্যাট আর লাইভের জন্য লগ ইন করুন",
  checkEmail: "অ্যাকাউন্ট কনফার্ম করতে ইমেইল চেক করুন, তারপর লগ ইন করুন।",
  people: "মানুষ",
  demoHosts: "নমুনা প্রোফাইল (ডেমো)",
  noPeople: "এখনো আর কেউ যোগ দেয়নি। বন্ধুকে সাইন আপ করতে বলুন!",
  callDeclined: "কল বাতিল করেছে",
  noAnswer: "কেউ ধরেনি",
  callEnded: "কল শেষ",
  userBusy: "অফলাইন — হয়তো কল পাবে না",
  becomeHost: "আমি হোস্ট (পেইড কল নেব)",
  save: "সেভ",
  saved: "সেভ হয়েছে",
  city: "শহর",
  waitingFor: "{name} এর জন্য অপেক্ষা করা হচ্ছে...",
  mediaBlocked: "ক্যামেরা/মাইক বন্ধ করা আছে। অ্যাড্রেস বারের বাম পাশের আইকনে ক্লিক করে Camera ও Microphone Allow করুন, তারপর রিলোড দিন।",
};

// Hindi falls back to English for any key not translated yet.
const hi: Dict = {
  ...en,
  tagline: "लाइव आओ · नए दोस्त · खुद जैसे रहो",
  hot: "हॉट",
  live: "लाइव",
  party: "पार्टी",
  match: "मैच",
  online: "ऑनलाइन",
  home: "होम",
  inbox: "इनबॉक्स",
  profile: "प्रोफ़ाइल",
  videoCall: "वीडियो कॉल",
  accept: "स्वीकार",
  cancel: "रद्द",
  messages: "संदेश",
  goLive: "लाइव जाएं",
  language: "भाषा",
};

const dictionaries: Record<Lang, Dict> = { en, bn, hi };

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Dict };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("zuvo-lang") as Lang | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    if (saved && saved in dictionaries) setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("zuvo-lang", l);
    document.documentElement.lang = l;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t: dictionaries[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
