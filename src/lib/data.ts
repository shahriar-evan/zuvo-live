// Mock data for the UI. Replace with your database (Supabase/Postgres) later.

export type Host = {
  id: string;
  name: string;
  city: string;
  country: string;
  age: number;
  level: number;
  likes: number;
  viewers: number;
  pricePerMin: number;
  status: "online" | "busy" | "offline";
  isLive: boolean;
  verified: boolean;
  photo: string;
  gallery: string[];
  bio: string;
};

const img = (n: number, size = 600) => `https://i.pravatar.cc/${size}?img=${n}`;

const raw: Array<[string, string, string, number, number[]]> = [
  ["Ayesha", "Dhaka", "Bangladesh", 22, [5, 9, 16, 20]],
  ["Olivia", "Dhaka", "Bangladesh", 24, [47, 44, 45, 41]],
  ["Riya", "Chittagong", "Bangladesh", 21, [32, 29, 31, 36]],
  ["Nusrat", "Sylhet", "Bangladesh", 23, [10, 1, 23, 24]],
  ["Mira", "Kuala Lumpur", "Malaysia", 25, [26, 25, 38, 39]],
  ["Sara", "Khulna", "Bangladesh", 22, [48, 43, 49, 40]],
  ["Tanha", "Rajshahi", "Bangladesh", 24, [19, 21, 27, 28]],
  ["Lina", "Dubai", "UAE", 26, [34, 35, 30, 33]],
];

export const hosts: Host[] = raw.map(([name, city, country, age, pics], i) => ({
  id: String(51569961 + i * 137),
  name,
  city,
  country,
  age,
  level: (i % 5) + 1,
  likes: 18 + ((i * 7) % 20),
  viewers: 900 + ((i * 431) % 2100),
  pricePerMin: [100, 80, 120, 60, 150, 90, 100, 200][i],
  status: i === 5 ? "busy" : "online",
  isLive: i !== 6,
  verified: i % 2 === 0,
  photo: img(pics[0]),
  gallery: pics.map((p) => img(p, 400)),
  bio: "Love music, coffee and good conversations ✨",
}));

export const getHost = (id: string) => hosts.find((h) => h.id === id);

export type Conversation = {
  hostId: string;
  last: string;
  unread: number;
};

export const conversations: Conversation[] = [
  { hostId: hosts[0].id, last: "Hi, how are you? 😊", unread: 2 },
  { hostId: hosts[2].id, last: "Hello!", unread: 1 },
  { hostId: hosts[3].id, last: "Are you free for a call?", unread: 1 },
  { hostId: hosts[1].id, last: "Thanks for the gift 💖", unread: 0 },
];

export const partyRooms = [
  { id: "p1", title: "Friday Night Adda", seats: 8, filled: 6, icon: "music" as const },
  { id: "p2", title: "Sing with me", seats: 6, filled: 3, icon: "mic" as const },
  { id: "p3", title: "Chill & Talk", seats: 8, filled: 7, icon: "coffee" as const },
  { id: "p4", title: "New friends welcome", seats: 4, filled: 1, icon: "party" as const },
];

export const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

/** Show a real user with the same card/profile design as the sample hosts. */
export function profileToHost(
  p: { id: string; name: string; city: string | null; country: string | null; bio: string | null; is_host: boolean; price_per_min: number },
  photo: string,
  online: boolean,
): Host {
  return {
    id: p.id,
    name: p.name,
    city: p.city || p.country || "",
    country: p.country || "",
    age: 0,
    level: 1,
    likes: 0,
    viewers: 0,
    pricePerMin: p.is_host ? p.price_per_min : 0,
    status: online ? "online" : "offline",
    isLive: false,
    verified: false,
    photo,
    gallery: [photo],
    bio: p.bio || "",
  };
}
