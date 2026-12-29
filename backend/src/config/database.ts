import mongoose, { type ConnectOptions } from "mongoose";
import { Booking } from "../models/Booking";
import { Resource } from "../models/Resource";
import { User } from "../models/User";

export async function connectDatabase(uri: string, options: ConnectOptions = {}) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000, ...options });
  // Wait for collections and indexes before serving requests.
  await Promise.all([User.init(), Resource.init(), Booking.init()]);
}

export async function isDatabaseUp() {
  if (mongoose.connection.readyState !== mongoose.ConnectionStates.connected) return false;
  try {
    await mongoose.connection.db?.admin().command({ ping: 1 }, { timeoutMS: 3_000 });
    return true;
  } catch {
    return false;
  }
}
