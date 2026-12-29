"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { RotateCw, SearchX } from "lucide-react";
import { useEffect, useState } from "react";
import { PAGE_SIZE } from "@/lib/constants";
import { requestJson } from "@/lib/http";
import type { Paginated, Resource } from "@/types/api";
import { Alert } from "./Alert";
import { Pagination } from "./Pagination";
import { RoomCard, RoomGrid, RoomGridSkeleton } from "./RoomCard";
import { SearchField } from "./SearchField";

/** Starts from the ISR catalogue, then fetches searches and other pages in the browser. */
export function ResourceBrowser({
  initialData,
  initialDataUpdatedAt,
}: {
  initialData?: Paginated<Resource>;
  initialDataUpdatedAt?: number;
}) {
  const [input, setInput] = useState("");
  const [{ q, page }, setQuery] = useState({ q: "", page: 1 });

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = input.trim();
      setQuery((current) => (current.q === next ? current : { q: next, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [input]);

  const { data, isPending, isError, error, isPlaceholderData, refetch } = useQuery({
    queryKey: ["resources", q, page],
    queryFn: () =>
      requestJson<Paginated<Resource>>(
        `/api/resources?${new URLSearchParams({ q, page: String(page), limit: String(PAGE_SIZE) })}`,
      ),
    initialData: q === "" && page === 1 ? initialData : undefined,
    // An older static page is shown at once, then its availability is refreshed.
    initialDataUpdatedAt,
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <div className="flex flex-col gap-4 border-b border-sand pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full max-w-lg">
          <SearchField
            label="Search rooms"
            placeholder="Name, building or amenity"
            value={input}
            onChange={setInput}
          />
        </div>
        {data && !isError && (
          <p role="status" className="shrink-0 text-sm text-muted">
            {data.meta.total} {data.meta.total === 1 ? "room" : "rooms"}
          </p>
        )}
      </div>

      <div className="mt-8" aria-busy={isPending || isPlaceholderData}>
        {isPending ? (
          <RoomGridSkeleton count={PAGE_SIZE} />
        ) : isError ? (
          <Alert tone="error" title="Rooms could not be loaded">
            <p>{error.message}</p>
            <button
              type="button"
              className="btn btn-secondary btn-small mt-3"
              onClick={() => refetch()}
            >
              <RotateCw aria-hidden="true" className="size-4" />
              Try again
            </button>
          </Alert>
        ) : data.meta.total === 0 ? (
          <div className="card flex flex-col items-start gap-3 p-8 sm:p-10">
            <SearchX aria-hidden="true" className="size-8 text-terracotta" />
            {q ? (
              <>
                <h2 className="text-heading">No study rooms match “{q}”</h2>
                <p className="text-muted">Try a different name, building or amenity.</p>
                <button type="button" className="btn btn-secondary mt-2" onClick={() => setInput("")}>
                  Show all rooms
                </button>
              </>
            ) : (
              <h2 className="text-heading">No study rooms have been added yet</h2>
            )}
          </div>
        ) : (
          <>
            <h2 className="sr-only">Results</h2>
            <div className={isPlaceholderData ? "opacity-60" : undefined}>
              <RoomGrid>
                {data.data.map((room) => (
                  <li key={room.id}>
                    <RoomCard room={room} />
                  </li>
                ))}
              </RoomGrid>
            </div>
            <div className="mt-10">
              <Pagination
                page={page}
                totalPages={data.meta.totalPages}
                disabled={isPlaceholderData}
                onChange={(next) => setQuery({ q, page: next })}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}
