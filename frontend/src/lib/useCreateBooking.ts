"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Booking, Resource } from "@/types/api";
import { requestJson } from "./http";
import { MY_BOOKINGS_KEY } from "./useMyBookings";

export interface NewBooking {
  resource: Resource;
  startTime: string;
  endTime: string;
}

/** Creates a booking optimistically in the cache shared by every list of the student's bookings. */
export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ resource, ...slot }: NewBooking) => {
      const body = JSON.stringify({ resourceId: resource.id, ...slot });
      return (await requestJson<{ data: Booking }>("/api/bookings", { method: "POST", body })).data;
    },

    onMutate: async (newBooking) => {
      // Stop a running refetch from overwriting the temporary booking.
      await queryClient.cancelQueries({ queryKey: MY_BOOKINGS_KEY });
      const previous = queryClient.getQueryData<Booking[]>(MY_BOOKINGS_KEY) ?? [];

      const temporary: Booking = {
        id: `temporary-${crypto.randomUUID()}`,
        status: "pending",
        ...newBooking,
      };
      queryClient.setQueryData<Booking[]>(MY_BOOKINGS_KEY, [temporary, ...previous]);

      return { previous, temporaryId: temporary.id };
    },

    // Rejected, for example with a 409 conflict: put the list back as it was.
    onError: (_error, _newBooking, context) => {
      if (context) queryClient.setQueryData(MY_BOOKINGS_KEY, context.previous);
    },

    // Accepted: replace the temporary booking with the real one from the server.
    onSuccess: (created, _newBooking, { temporaryId }) => {
      queryClient.setQueryData<Booking[]>(MY_BOOKINGS_KEY, (current = []) =>
        current.map((booking) => (booking.id === temporaryId ? created : booking)),
      );
    },

    // Not awaited, so that the result is shown without waiting for the refetch.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: MY_BOOKINGS_KEY });
    },
  });
}
