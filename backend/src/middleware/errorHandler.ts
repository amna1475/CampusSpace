import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";

export const notFoundHandler: RequestHandler = (req) => {
  throw new AppError(404, "NOT_FOUND", `Cannot ${req.method} ${req.path}`);
};

/** Every error response has the shape { error: { code, message, details? } }. */
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    const message = details[0]?.message ?? "Invalid input";
    return res.status(422).json({ error: { code: "VALIDATION_ERROR", message, details } });
  }

  // Errors raised by express.json(), such as malformed JSON or an oversized body
  if (err?.expose === true && err.status >= 400 && err.status < 500) {
    return res
      .status(err.status)
      .json({ error: { code: "BAD_REQUEST", message: "The request body could not be read." } });
  }

  req.log.error({ err }, "Unhandled error");
  return res
    .status(500)
    .json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." } });
};
