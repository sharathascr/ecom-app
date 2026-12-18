import mongoose from "mongoose";
import { getEnv } from "./env.js";

export default async function connectDatabase() {
  const { mongoUri } = getEnv();
  if (!mongoUri) {
    throw new Error("Missing required environment variable: MONGO_URI");
  }

  mongoose.connection.on("connected", () => {
    console.info("MongoDB connected");
  });
  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error.message);
  });

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  return mongoose.connection;
}
