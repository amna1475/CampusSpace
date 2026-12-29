import { type HydratedDocument, type InferSchemaType, model, Schema } from "mongoose";

export const ROLES = ["student", "staff"] as const;
export type Role = (typeof ROLES)[number];

const userSchema = new Schema({
  username: { type: String, required: true, unique: true, trim: true },
  // Excluded from queries unless explicitly selected
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ROLES, required: true },
});

export type UserDocument = HydratedDocument<InferSchemaType<typeof userSchema>>;
export const User = model("User", userSchema);
