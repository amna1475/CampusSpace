"use client";

import { useQuery } from "@tanstack/react-query";
import type { Booking } from "@/types/api";
import { requestJson } from "./http";

export const MY_BOOKINGS_KEY = ["bookings", "mine"];

export function useMyBookings(enabled = true) {
  return useQuery({
    queryKey: MY_BOOKINGS_KEY,
    queryFn: async () => (await requestJson<{ data: Booking[] }>("/api/bookings/mine")).data,
    enabled,
  });
}
