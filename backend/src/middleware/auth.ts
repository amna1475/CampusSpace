import type { RequestHandler } from "express";
import type { Role } from "../models/User";
import { verifyAccessToken } from "../services/tokenService";
import { AppError } from "../utils/AppError";

/** Requires a valid Bearer token and stores its user in res.locals.user. */
export const authenticate: RequestHandler = (req, res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    throw new AppError(401, "UNAUTHENTICATED", "Please log in to continue.");
  }
  res.locals.user = verifyAccessToken(token);
  next();
};

/** Use after authenticate. */
export const requireRole =
  (role: Role): RequestHandler =>
  (_req, res, next) => {
    if (res.locals.user.role !== role) {
      throw new AppError(403, "FORBIDDEN", `Only ${role} accounts can do this.`);
    }
    next();
  };
