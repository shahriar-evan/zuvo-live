"use client";

import Link from "next/link";
import { Heart, MapPin, User, Video } from "lucide-react";
import { fmt, type Host } from "@/lib/data";
import { LiveBadge, StatusPill } from "./ui";

export function HostCard({ host, href }: { host: Host; href?: string }) {
  return (
    <Link
      href={href ?? `/host/${host.id}`}
      className="card-border group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-surface"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={host.photo} alt={host.name} className="h-full w-full object-cover transition group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
      <div className="absolute left-2 right-2 top-2 flex justify-between">
        <StatusPill status={host.status} />
        {host.isLive && <LiveBadge />}
      </div>
      <div className="absolute bottom-2.5 left-2.5 right-2.5">
        <div className="text-lg font-bold leading-tight">{host.name}</div>
        <div className="flex items-center gap-1 text-xs text-white/80">
          <MapPin size={12} /> {host.city}
        </div>
        <div className="mt-1.5 flex items-center gap-1.5">
          {host.likes > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-pink px-2 py-0.5 text-xs font-semibold">
              <Heart size={11} fill="currentColor" /> {host.likes}
            </span>
          )}
          {host.viewers > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs">
              <User size={11} /> {fmt(host.viewers)}
            </span>
          )}
        </div>
      </div>
      <span className="bg-brand glow absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full">
        <Video size={20} fill="currentColor" />
      </span>
    </Link>
  );
}
