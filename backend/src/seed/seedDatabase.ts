import bcrypt from "bcryptjs";
import { Resource } from "../models/Resource";
import { User } from "../models/User";
import { resources, users } from "./data";

/** Safe to run repeatedly: seeded records are updated in place and nothing is deleted. */
export async function seedDatabase() {
  for (const { username, password, role } of users) {
    const passwordHash = await bcrypt.hash(password, 10);
    await User.updateOne({ username }, { passwordHash, role }, { upsert: true, runValidators: true });
  }
  for (const resource of resources) {
    await Resource.updateOne({ name: resource.name }, resource, { upsert: true, runValidators: true });
  }
  return { users: users.length, resources: resources.length };
}
