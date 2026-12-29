import mongoose from "mongoose";
import { createApp } from "./app";
import { connectDatabase } from "./config/database";
import { env } from "./config/env";
import { logger } from "./config/logger";

async function main() {
  await connectDatabase(env.MONGODB_URI);

  const server = createApp().listen(env.PORT, (error) => {
    if (error) {
      logger.fatal({ err: error }, "Failed to start API");
      process.exit(1);
    }
    logger.info({ port: env.PORT }, "API listening");
  });

  // Render sends SIGTERM on every deploy: finish open requests, then exit.
  process.on("SIGTERM", () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  });
}

main().catch((error) => {
  logger.fatal({ err: error }, "Failed to start API");
  process.exit(1);
});
