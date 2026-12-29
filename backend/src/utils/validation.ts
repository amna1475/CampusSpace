import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { BOOKING_STATUSES } from "../models/Booking";

const blankToUndefined = (value: unknown) => (value === "" ? undefined : value);

export const objectId = z
  .string()
  .length(24, "Invalid ID")
  .refine((value) => isValidObjectId(value), "Invalid ID");

// One spelling per account: registration numbers in capitals, everything else in lowercase.
const normaliseUsername = (value: string) =>
  /^[a-z]{2}\d{2}-[a-z]{2,4}-\d{3}$/i.test(value) ? value.toUpperCase() : value.toLowerCase();

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required").transform(normaliseUsername),
  password: z.string().min(1, "Password is required"),
});

// Unknown fields such as "role" are dropped.
export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .regex(
      /^[\w-]{3,20}$/,
      "Username must be 3 to 20 letters, numbers, hyphens or underscores, without spaces.",
    )
    .transform(normaliseUsername),
  password: z
    .string()
    .min(8, "Password must have at least 8 characters.")
    // bcrypt ignores everything after 72 bytes
    .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long."),
});

export const paginationSchema = z.object({
  page: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).max(100_000).default(1)),
  limit: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).max(50).default(10)),
});

export const resourceQuerySchema = paginationSchema.extend({
  q: z.string().trim().max(100).default(""),
});

const dateTime = z.iso
  .datetime({
    offset: true,
    error: "Must be an ISO 8601 date and time with a timezone",
    abort: true, // skip the range checks below, which need real dates
  })
  .transform((value) => new Date(value));

export const createBookingSchema = z
  .object({ resourceId: objectId, startTime: dateTime, endTime: dateTime })
  .refine((b) => b.endTime > b.startTime, {
    path: ["endTime"],
    message: "End time must be after start time",
  })
  .refine((b) => b.startTime.getTime() > Date.now(), {
    path: ["startTime"],
    message: "Start time must be in the future",
  });

export const updateStatusSchema = z.object({ status: z.enum(BOOKING_STATUSES) });
