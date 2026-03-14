import mongoose from "mongoose";

// ─────────────────────────────────────────────────────────────────────────────
// Next.js serverless functions are stateless — each cold start creates a new
// module scope. We cache the connection on the global object so that hot
// reloads in development and multiple concurrent invocations in production
// reuse the same Mongoose connection instead of opening a new one every time.
// ─────────────────────────────────────────────────────────────────────────────

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable in .env.local"
  );
}

/**
 * Global cache for the Mongoose connection across hot reloads.
 * @type {{ conn: mongoose.Connection | null, promise: Promise<mongoose.Connection> | null }}
 */
let cached = global._mongoose;

if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

/**
 * Returns a cached Mongoose connection or creates a new one.
 * Safe to call multiple times — will always return the same connection.
 *
 * @returns {Promise<mongoose.Connection>}
 */
export async function connectDB() {
  // Return cached connection if already established
  if (cached.conn) {
    return cached.conn;
  }

  // If a connection is already being established, wait for it
  if (!cached.promise) {
    const opts = {
      bufferCommands: false,       // Fail fast if not connected
      maxPoolSize: 10,             // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds
      socketTimeoutMS: 45000,      // Close sockets after 45 seconds of inactivity
      family: 4,                   // Use IPv4, skip trying IPv6
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((m) => {
        console.log("✅ MongoDB connected");
        return m.connection;
      })
      .catch((err) => {
        // Reset the promise so the next call can retry
        cached.promise = null;
        console.error("❌ MongoDB connection error:", err.message);
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

/**
 * Disconnect from MongoDB.
 * Used in tests and scripts — not needed in Next.js route handlers.
 */
export async function disconnectDB() {
  if (cached.conn) {
    await mongoose.disconnect();
    cached.conn = null;
    cached.promise = null;
    console.log("🔌 MongoDB disconnected");
  }
}

export default connectDB;
