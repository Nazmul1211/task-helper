import mongoose from "mongoose";

declare global {
  var mongooseCache:
    | {
        conn: typeof mongoose | null;
        promise: Promise<typeof mongoose> | null;
      }
    | undefined;
}

const cached = globalThis.mongooseCache ?? { conn: null, promise: null };
globalThis.mongooseCache = cached;

function databaseUri() {
  return process.env.MONGODB_URI?.trim() || process.env.DATABASE_URL?.trim();
}

export function isDatabaseConfigured(): boolean {
  return Boolean(databaseUri());
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = databaseUri();
  if (!uri) {
    throw new Error(
      "Set MONGODB_URI or DATABASE_URL to a MongoDB connection string."
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 8_000,
      })
      .then((mongooseInstance) => mongooseInstance)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
