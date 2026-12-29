import mongoose from "mongoose";
import { connectDatabase } from "../config/database";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { seedDatabase } from "./seedDatabase";

async function main() {
  await connectDatabase(env.MONGODB_URI);
  logger.info(await seedDatabase(), "Database seeded");
}

main()
  .catch((error) => {
    logger.fatal({ err: error }, "Seeding failed");
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
