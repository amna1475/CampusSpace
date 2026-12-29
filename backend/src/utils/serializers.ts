import type { BookingDocument } from "../models/Booking";
import type { ResourceDocument } from "../models/Resource";
import type { UserDocument } from "../models/User";

// Explicit API shapes, so internal fields can never leak into a response.

export const toUser = (user: UserDocument) => ({
  id: user.id as string,
  username: user.username,
  role: user.role,
});

export const toResource = (resource: ResourceDocument) => ({
  id: resource.id as string,
  name: resource.name,
  description: resource.description,
  location: resource.location,
  capacity: resource.capacity,
  amenities: resource.amenities,
});

export const toBooking = (
  booking: Pick<BookingDocument, "id" | "startTime" | "endTime" | "status" | "createdAt" | "updatedAt">,
) => ({
  id: booking.id as string,
  startTime: booking.startTime,
  endTime: booking.endTime,
  status: booking.status,
  createdAt: booking.createdAt,
  updatedAt: booking.updatedAt,
});
