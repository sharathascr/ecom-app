import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const currentDirectory = dirname(fileURLToPath(import.meta.url));

dotenv.config({
  path: [
    resolve(currentDirectory, "../../.env"),
    resolve(currentDirectory, "../../../.env"),
  ],
});

export function getEnv() {
  return {
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number(process.env.PORT || process.env.BACKEND_PORT || 8081),
    mongoUri: process.env.MONGO_URI || process.env.MONGODB_CONNECTION_URL,
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
    stripeSecretKey: process.env.STRIPE_SECRET_KEY,
    stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
    seedAdminEmail: process.env.SEED_ADMIN_EMAIL,
    seedAdminPassword: process.env.SEED_ADMIN_PASSWORD,
  };
}

export function validateEnv() {
  const env = getEnv();
  const missing = [];

  if (!env.mongoUri) missing.push("MONGO_URI");
  if (!env.jwtAccessSecret || env.jwtAccessSecret.length < 32) {
    missing.push("JWT_ACCESS_SECRET (minimum 32 characters)");
  }
  if (!env.jwtRefreshSecret || env.jwtRefreshSecret.length < 32) {
    missing.push("JWT_REFRESH_SECRET (minimum 32 characters)");
  }
  if (!Number.isInteger(env.port) || env.port < 1 || env.port > 65535) {
    missing.push("PORT (integer between 1 and 65535)");
  }
  if (Boolean(env.stripeSecretKey) !== Boolean(env.stripeWebhookSecret)) {
    missing.push("STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET must be configured together");
  }

  if (missing.length) {
    throw new Error(`Invalid backend environment configuration: ${missing.join(", ")}`);
  }

  return env;
}
