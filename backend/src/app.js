import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import swaggerUi from "swagger-ui-express";
import openapi from "./openapi.js";
import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";
import { getEnv } from "./config/env.js";
import AppError from "./utils/AppError.js";
import { stripeWebhook } from "./controllers/orderController.js";

export function createApp() {
  const app = express();
  const { clientUrl, nodeEnv } = getEnv();
  const allowedOrigins = clientUrl.split(",").map((origin) => origin.trim());

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new AppError(403, "Origin is not allowed by CORS"));
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }));
  app.use(morgan(nodeEnv === "production" ? "combined" : "dev"));
  app.use("/api", rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: (req) => req.originalUrl === "/api/v1/orders/webhook",
    handler(req, res) {
      return res.status(429).json({
        success: false,
        message: "Too many requests. Try again later.",
        errors: [],
      });
    },
  }));
  app.post(
    "/api/v1/orders/webhook",
    express.raw({ type: "application/json", limit: "100kb" }),
    stripeWebhook,
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb" }));

  app.get("/api/v1/health", (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Service health",
      data: { status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "not-connected" },
    });
  });
  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/products", productRoutes);
  app.use("/api/v1/cart", cartRoutes);
  app.use("/api/v1/orders", orderRoutes);
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi));
  app.get("/api/openapi.json", (req, res) => res.json(openapi));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp();
