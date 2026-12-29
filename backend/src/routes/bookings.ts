import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth";
import { Booking } from "../models/Booking";
import type { ResourceDocument } from "../models/Resource";
import type { UserDocument } from "../models/User";
import { createBooking, updateBookingStatus } from "../services/bookingService";
import { AppError } from "../utils/AppError";
import { toBooking, toResource, toUser } from "../utils/serializers";
import {
  createBookingSchema,
  objectId,
  paginationSchema,
  updateStatusSchema,
} from "../utils/validation";

export const bookingsRouter = Router();

bookingsRouter.use(authenticate);

bookingsRouter.post("/", requireRole("student"), async (req, res) => {
  const input = createBookingSchema.parse(req.body);
  const { booking, resource } = await createBooking({ ...input, userId: res.locals.user.id });

  res.status(201).json({ data: { ...toBooking(booking), resource: toResource(resource) } });
});

bookingsRouter.get("/mine", requireRole("student"), async (_req, res) => {
  const bookings = await Booking.find({ userId: res.locals.user.id })
    .sort({ startTime: -1 })
    .populate<{ resourceId: ResourceDocument | null }>("resourceId");

  res.json({
    data: bookings.map((booking) => ({
      ...toBooking(booking),
      resource: booking.resourceId && toResource(booking.resourceId),
    })),
  });
});

bookingsRouter.get("/", requireRole("staff"), async (req, res) => {
  const { page, limit } = paginationSchema.parse(req.query);

  const [bookings, total] = await Promise.all([
    Booking.find()
      .sort({ startTime: -1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate<{ resourceId: ResourceDocument | null }>("resourceId")
      .populate<{ userId: UserDocument | null }>("userId"),
    Booking.countDocuments(),
  ]);

  res.json({
    data: bookings.map((booking) => ({
      ...toBooking(booking),
      resource: booking.resourceId && toResource(booking.resourceId),
      user: booking.userId && toUser(booking.userId),
    })),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

bookingsRouter.patch("/:id/status", requireRole("staff"), async (req, res) => {
  const id = objectId.safeParse(req.params.id);
  if (!id.success) throw new AppError(404, "NOT_FOUND", "Booking not found.");
  const { status } = updateStatusSchema.parse(req.body);

  res.json({ data: toBooking(await updateBookingStatus(id.data, status)) });
});
