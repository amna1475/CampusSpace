import { type HydratedDocument, type InferSchemaType, model, Schema } from "mongoose";

const resourceSchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  capacity: { type: Number, required: true, min: 1 },
  amenities: { type: [String], required: true },
  // Internal counter used to serialise bookings per room (see bookingService)
  bookingLock: { type: Number, default: 0, select: false },
});

export type ResourceDocument = HydratedDocument<InferSchemaType<typeof resourceSchema>>;
export const Resource = model("Resource", resourceSchema);
