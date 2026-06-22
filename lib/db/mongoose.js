import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable in .env.local");
}

/**
 * In Next.js serverless functions, each request can spin up a new instance.
 * We cache the connection on the global object so it survives between requests
 * in development (and between warm invocations in production).
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  // If we already have a live connection, return it immediately
  if (cached.conn) {
    return cached.conn;
  }

  // If no connection attempt is in progress, start one
  if (!cached.promise) {
    const opts = {
      bufferCommands: false, // Don't buffer commands if disconnected — fail fast
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log("✅ MongoDB connected successfully");
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Reset promise so the next call retries the connection
    cached.promise = null;
    console.error("❌ MongoDB connection failed:", error);
    throw error;
  }

  return cached.conn;
}

export default connectDB;