import "server-only";
import pino from "pino";

/** Structured JSON logs on stdout. Never pass it headers, bodies, cookies or query strings. */
export const logger = pino({ level: process.env.LOG_LEVEL || "info" });
