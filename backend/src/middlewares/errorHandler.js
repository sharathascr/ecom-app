import AppError from "../utils/AppError.js";
import { getEnv } from "../config/env.js";

export function notFound(req, res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.path}`));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";
  let errors = error.errors || [];

  if (error.name === "ValidationError") {
    statusCode = 422;
    message = "Request validation failed";
    errors = Object.values(error.errors).map(({ path, message: detail }) => ({
      field: path,
      message: detail,
    }));
  } else if (error.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists";
    errors = [];
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier";
    errors = [];
  }

  if (statusCode >= 500) {
    console.error(error);
    if (getEnv().nodeEnv === "production") message = "Internal server error";
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}
