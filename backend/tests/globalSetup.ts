import { mkdir, mkdtemp } from "node:fs/promises";
import path from "node:path";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";

// One temporary replica set for the whole run; each test file uses its own database.
export default async function globalSetup() {
  // Kept on the project's drive: MongoDB needs 500 MB free, and the system drive may be full.
  const cache = path.resolve("node_modules/.cache");
  await mkdir(cache, { recursive: true });
  const dbPath = await mkdtemp(path.join(cache, "test-db-"));

  const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 }, instanceOpts: [{ dbPath }] });
  process.env.TEST_MONGODB_URI = mongo.getUri();
  (globalThis as { __MONGO__?: MongoMemoryReplSet }).__MONGO__ = mongo;
}
