import mongoose from "mongoose";
import {
  ACTIVE_STATUSES,
  Booking,
  BOOKING_STATUSES,
  type BookingStatus,
} from "../models/Booking";
import { Resource } from "../models/Resource";
import { AppError } from "../utils/AppError";

interface NewBooking {
  userId: string;
  resourceId: string;
  startTime: Date;
  endTime: Date;
}

/**
 * Creates a booking unless it overlaps another one that still holds the same room.
 *
 * Checking and then inserting is not safe alone: two simultaneous requests could
 * both see a free slot. Each transaction therefore first writes to the room
 * document. MongoDB lets only one of them do so at a time; the other is retried
 * by withTransaction and then sees the first booking.
 */
export async function createBooking({ userId, resourceId, startTime, endTime }: NewBooking) {
  return mongoose.connection.withSession((session) =>
    session.withTransaction(async () => {
      const resource = await Resource.findByIdAndUpdate(
        resourceId,
        { $inc: { bookingLock: 1 } },
        { session, returnDocument: "after" },
      );
      if (!resource) throw new AppError(404, "NOT_FOUND", "Study room not found.");

      // Slots overlap when each starts before the other ends; back-to-back slots do not.
      // Completing a booking frees its room only once it has started, so that marking a future
      // booking as completed cannot let someone else take the same slot.
      const conflict = await Booking.exists({
        resourceId,
        $or: [{ status: { $in: ACTIVE_STATUSES } }, { startTime: { $gt: new Date() } }],
        startTime: { $lt: endTime },
        endTime: { $gt: startTime },
      }).session(session);

      if (conflict) {
        throw new AppError(
          409,
          "BOOKING_CONFLICT",
          "This room is already booked during the selected time slot. Please choose another time.",
        );
      }

      const booking = new Booking({ userId, resourceId, startTime, endTime });
      await booking.save({ session });
      return { booking, resource };
    }),
  );
}

/** Moves a booking exactly one step forward: pending -> confirmed -> completed. */
export async function updateBookingStatus(id: string, status: BookingStatus) {
  const previous = BOOKING_STATUSES[BOOKING_STATUSES.indexOf(status) - 1];

  // Matching on the previous status makes the check and the update one atomic step.
  const updated =
    previous &&
    (await Booking.findOneAndUpdate(
      { _id: id, status: previous },
      { status },
      { returnDocument: "after" },
    ));
  if (updated) return updated;

  const existing = await Booking.findById(id);
  if (!existing) throw new AppError(404, "NOT_FOUND", "Booking not found.");
  throw new AppError(
    409,
    "INVALID_STATUS_TRANSITION",
    `A ${existing.status} booking cannot be changed to ${status}.`,
  );
}
