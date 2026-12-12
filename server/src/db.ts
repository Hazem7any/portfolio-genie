import mongoose from "mongoose";
import dns from "node:dns";

let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new Error("MONGODB_NOT_CONFIGURED");
  }

  if (!connectionPromise) {
    const dnsServers = process.env.MONGODB_DNS_SERVERS;

    if (dnsServers) {
      dns.setServers(dnsServers.split(",").map(s => s.trim()));
    }

    connectionPromise = mongoose
      .connect(uri, {
        dbName: process.env.MONGODB_DB_NAME || "portfolio_genie",
        serverSelectionTimeoutMS: 15000,
      })
      .finally(() => {
        connectionPromise = null;
      });
  }

  return connectionPromise;
}