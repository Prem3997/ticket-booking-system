import mongoose from "mongoose";
import { MongooseCache } from "@/types/mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in the environment variables");
}

const cached: MongooseCache = global.mongoose || {
  conn: null,
  promise: null,
};

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      dbName: "ticket-booking",
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
