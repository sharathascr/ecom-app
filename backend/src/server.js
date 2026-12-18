import { createServer } from "node:http";
import process from "node:process";
import mongoose from "mongoose";
import connectDatabase from "./config/db.js";
import { validateEnv } from "./config/env.js";
import app from "./app.js";

async function startServer() {
  const env = validateEnv();
  await connectDatabase();

  const server = createServer(app);
  server.listen(env.port, () => {
    console.info(`Backend listening on port ${env.port}`);
  });

  const shutdown = (signal) => {
    console.info(`${signal} received; shutting down`);
    server.close(async (error) => {
      if (error) {
        console.error("HTTP server shutdown failed:", error.message);
        process.exitCode = 1;
      }
      await mongoose.disconnect();
      process.exit();
    });
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
  return server;
}

startServer().catch((error) => {
  console.error("Backend startup failed:", error.message);
  process.exitCode = 1;
});
