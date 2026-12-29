"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";
import type { Paginated, Resource } from "@/types/api";
import { requestJson } from "./http";

/** The first 50 rooms by name (the API's largest page), cached once for every list that needs them. */
export const roomsQuery = queryOptions({
  queryKey: ["resources", "all"],
  queryFn: async () =>
    (await requestJson<Paginated<Resource>>("/api/resources?limit=50")).data,
  staleTime: 60_000,
});

export function useRooms(enabled = true) {
  return useQuery({ ...roomsQuery, enabled });
}
