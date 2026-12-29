import jwt, { type SignOptions } from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env";
import { ROLES, type UserDocument } from "../models/User";
import { AppError } from "../utils/AppError";

const payloadSchema = z.object({ sub: z.string(), username: z.string(), role: z.enum(ROLES) });

export function signAccessToken(user: UserDocument) {
  return jwt.sign({ username: user.username, role: user.role }, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
}

export function verifyAccessToken(token: string) {
  try {
    const payload = payloadSchema.parse(
      jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] }),
    );
    return { id: payload.sub, username: payload.username, role: payload.role };
  } catch {
    throw new AppError(401, "INVALID_TOKEN", "Your session is invalid or has expired. Please log in again.");
  }
}
