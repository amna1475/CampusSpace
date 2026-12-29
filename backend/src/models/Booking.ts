import { type HydratedDocument, type InferSchemaType, model, Schema } from "mongoose";

export const BOOKING_STATUSES = ["pending", "confirmed", "completed"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Statuses that occupy a room's time slot. Before its start, a completed booking does too. */
export const ACTIVE_STATUSES: BookingStatus[] = ["pending", "confirmed"];

const bookingSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    resourceId: { type: Schema.Types.ObjectId, ref: "Resource", required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    status: { type: String, enum: BOOKING_STATUSES, default: "pending", required: true },
  },
  { timestamps: true },
);

bookingSchema.index({ resourceId: 1, status: 1, startTime: 1 });
bookingSchema.index({ userId: 1, startTime: -1 });

export type BookingDocument = HydratedDocument<InferSchemaType<typeof bookingSchema>>;
export const Booking = model("Booking", bookingSchema);
