"use client";

import { useQuery } from "@tanstack/react-query";
import { heroPhoto, roomPhoto } from "./roomPhotos";
import { roomsQuery } from "./useRooms";

/** Rooms for the landing page, loaded in the browser so that the page itself stays static. */
export function useFeaturedRooms() {
  return useQuery({
    ...roomsQuery,
    select: (rooms) => {
      const hero = rooms.find((room) => roomPhoto(room.name) === heroPhoto);
      return { hero, featured: rooms.filter((room) => room !== hero).slice(0, 3) };
    },
  });
}
