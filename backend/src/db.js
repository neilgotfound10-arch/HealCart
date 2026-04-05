import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

let dbConnected = false;
let dbLastError = null;
let reconnectTimer = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }

  mongoose.set("strictQuery", true);
  try {
    await mongoose.connect(uri);
    // eslint-disable-next-line no-console
    console.log("MongoDB connected");
    dbConnected = true;
    dbLastError = null;
  } catch (err) {
    dbConnected = false;
    dbLastError = err?.message || String(err);
    throw err;
  }
}

export function isDbConnected() {
  return dbConnected;
}

export function getDbLastError() {
  return dbLastError;
}

export function startDbReconnectLoop(intervalMs = 15000) {
  if (reconnectTimer) return;
  reconnectTimer = setInterval(async () => {
    if (dbConnected) return;
    try {
      await connectDB();
      // eslint-disable-next-line no-console
      console.log("MongoDB reconnected automatically.");
    } catch (err) {
      dbLastError = err?.message || String(err);
      // eslint-disable-next-line no-console
      console.log(`MongoDB reconnect retry failed: ${dbLastError}`);
    }
  }, intervalMs);
}

