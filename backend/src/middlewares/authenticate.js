import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getEnv } from "../config/env.js";
import AppError from "../utils/AppError.js";

export default async function authenticate(req, res, next) {
  try {
    const authorization = req.get("authorization") || "";
    const [scheme, token] = authorization.split(" ");
    if (scheme !== "Bearer" || !token) {
      throw new AppError(401, "Authentication required");
    }

    const { jwtAccessSecret } = getEnv();
    if (!jwtAccessSecret) throw new AppError(500, "Authentication is not configured");
    const payload = jwt.verify(token, jwtAccessSecret, { issuer: "ecom-app" });
    if (payload.type !== "access" || !payload.sub) {
      throw new AppError(401, "Invalid access token");
    }

    const user = await User.findById(payload.sub).select("+tokenVersion");
    if (!user || user.tokenVersion !== payload.tokenVersion) {
      throw new AppError(401, "Session is no longer valid");
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    return next(new AppError(401, "Invalid or expired access token"));
  }
}
