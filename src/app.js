import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundHandler } from "./middleware/notFoundHandler.js";
import healthRoutes from "./routes/healthRoutes.js";
import schemaRoutes from "./routes/schemaRoutes.js";
import callRoutes from "./routes/callRoutes.js";
import metricsRoutes from "./routes/metricsRoutes.js";
import failureRoutes from "./routes/failureRoutes.js";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(rateLimit({
  windowMs: env.rateLimitWindowMs,
  limit: env.rateLimitMax,
  standardHeaders: "draft-8",
  legacyHeaders: false
}));
app.use(requestLogger);

app.use("/health", healthRoutes);
app.use("/api/schemas", schemaRoutes);
app.use("/api/call", callRoutes);
app.use("/api/metrics", metricsRoutes);
app.use("/api/failures", failureRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
