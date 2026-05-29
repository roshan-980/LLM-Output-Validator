import { ZodError } from "zod";
import { logger } from "../config/logger.js";

export const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Request validation failed",
      errors: err.issues
    });
  }

  const statusCode = err.statusCode || 500;
  logger.error(err.message, {
    stack: err.stack,
    path: req.originalUrl,
    method: req.method
  });

  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Internal server error" : err.message
  });
};
