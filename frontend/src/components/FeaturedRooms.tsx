"use client";

import { ArrowRight, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { useFeaturedRooms } from "@/lib/useFeaturedRooms";
import { RoomCard, RoomGrid, RoomGridSkeleton } from "./RoomCard";

/** The small card over the hero photo, describing the room that the photo stands for. */
export function HeroRoomCard() {
  const { data } = useFeaturedRooms();
  if (!data?.hero) return null;
  const { id, name, location, capacity } = data.hero;

  return (
    <div className="absolute inset-x-4 bottom-4 rounded-card border border-sand bg-paper p-5 shadow-float sm:inset-x-auto sm:left-6 sm:bottom-6 sm:w-76 lg:-left-10">
      <p className="font-serif text-xl leading-tight font-medium text-forest">{name}</p>
      <p className="mt-2 flex items-start gap-2 text-sm text-muted">
        <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-terracotta" />
        {location}
      </p>
      <div className="mt-1.5 flex items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-2 text-muted">
          <Users aria-hidden="true" className="size-4 text-terracotta" />
          Seats {capacity}
        </span>
        <Link
          href={`/resources/${id}`}
          aria-label={`View ${name}`}
          className="flex items-center gap-1.5 font-semibold text-forest underline-offset-4 hover:underline"
        >
          View Room
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </div>
  );
}

export function FeaturedRooms() {
  const { data, isPending, isError } = useFeaturedRooms();

  if (isPending) return <RoomGridSkeleton count={3} />;
  if (isError || data.featured.length === 0) {
    return (
      <p className="text-muted">
        Featured rooms are not available right now.{" "}
        <Link href="/resources" className="link">
          Open the full catalogue
        </Link>
      </p>
    );
  }

  return (
    <RoomGrid>
      {data.featured.map((room, index) => (
        // Two columns on tablets, so leave out the third card there
        <li key={room.id} className={index === 2 ? "sm:max-lg:hidden" : undefined}>
          <RoomCard room={room} />
        </li>
      ))}
    </RoomGrid>
  );
}
