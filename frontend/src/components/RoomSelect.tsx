"use client";

import { useRooms } from "@/lib/useRooms";

/** Chooses the room to book when the form is not already on a room's page. */
export function RoomSelect({ error }: { error?: string }) {
  const { data: rooms, isError, refetch } = useRooms();

  return (
    <div>
      <label htmlFor="room" className="block text-sm font-semibold">
        Study room
      </label>
      <select
        id="room"
        name="room"
        required
        disabled={!rooms}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "room-error" : undefined}
        className="input mt-1.5"
      >
        <option value="">{rooms || isError ? "Choose a room" : "Loading rooms…"}</option>
        {rooms?.map((room) => (
          <option key={room.id} value={room.id}>
            {room.name} (seats {room.capacity})
          </option>
        ))}
      </select>
      {isError && !rooms ? (
        <p role="alert" className="mt-1.5 text-sm text-terracotta-deep">
          Rooms could not be loaded.{" "}
          <button type="button" className="link cursor-pointer" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      ) : (
        error && (
          <p id="room-error" className="mt-1.5 text-sm text-terracotta-deep">
            {error}
          </p>
        )
      )}
    </div>
  );
}
