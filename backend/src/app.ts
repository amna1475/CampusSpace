import cors from "cors";
import express from "express";
import helmet from "helmet";
import { isDatabaseUp } from "./config/database";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { requestLogger } from "./middleware/requestLogger";
import { authRouter } from "./routes/auth";
import { bookingsRouter } from "./routes/bookings";
import { resourcesRouter } from "./routes/resources";

export function createApp() {
  const app = express();

  app.use(requestLogger);
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, exposedHeaders: ["x-correlation-id"] }));
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/v1/health", async (_req, res) => {
    const up = await isDatabaseUp();
    res
      .status(up ? 200 : 503)
      .json({ status: up ? "ok" : "unavailable", database: up ? "connected" : "disconnected" });
  });

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/resources", resourcesRouter);
  app.use("/api/v1/bookings", bookingsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
