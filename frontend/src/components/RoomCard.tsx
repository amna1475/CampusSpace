import { ArrowRight, MapPin, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { roomPhoto } from "@/lib/roomPhotos";
import type { Resource } from "@/types/api";
import { Amenities } from "./Amenities";
import { AvailabilityBadge } from "./AvailabilityBadge";

export function RoomCard({ room }: { room: Resource }) {
  const { src, alt } = roomPhoto(room.name);

  return (
    <article className="card group relative flex h-full flex-col overflow-hidden transition-colors hover:border-forest">
      <Image
        src={src}
        alt={alt}
        placeholder="blur"
        sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
        className="aspect-[3/2] w-full object-cover"
      />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[1.375rem] leading-tight">{room.name}</h3>
        <p className="mt-2 flex items-start gap-2 text-sm text-muted">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-terracotta" />
          {room.location}
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-3 text-sm text-muted">
          <p className="flex items-center gap-2">
            <Users aria-hidden="true" className="size-4 shrink-0 text-terracotta" />
            Seats {room.capacity}
          </p>
          {room.available !== undefined && <AvailabilityBadge available={room.available} />}
        </div>
        <Amenities
          items={room.amenities}
          className="mt-4 mb-5 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-sand pt-4 text-sm"
        />
        {/* The link covers the whole card, so there is one clear target */}
        <Link
          href={`/resources/${room.id}`}
          aria-label={`View ${room.name}`}
          className="mt-auto inline-flex items-center gap-2 self-start font-semibold text-forest after:absolute after:inset-0"
        >
          View Room
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform motion-safe:group-hover:translate-x-1"
          />
        </Link>
      </div>
    </article>
  );
}

export function RoomGrid({ children }: { children: React.ReactNode }) {
  return <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>;
}

export function RoomGridSkeleton({ count }: { count: number }) {
  return (
    <div role="status">
      <span className="sr-only">Loading study rooms…</span>
      <div aria-hidden="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="card overflow-hidden">
            <div className="skeleton aspect-[3/2] rounded-none" />
            <div className="space-y-3 p-5">
              <div className="skeleton h-6 w-2/3" />
              <div className="skeleton h-4 w-4/5" />
              <div className="skeleton h-4 w-1/3" />
              <div className="skeleton mt-6 h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
