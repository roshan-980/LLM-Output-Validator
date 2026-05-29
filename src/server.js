import { app } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { prisma } from "./config/prisma.js";

if (!env.openRouterApiKey) {
  logger.warn("OPENROUTER_API_KEY is not configured. /api/call will fail until it is added.");
}

const server = app.listen(env.port, () => {
  logger.info(`Server running on port ${env.port}`);
});

const shutdown = async (signal) => {
  logger.info(`${signal} received. Shutting down server...`);

  server.close(async () => {
    await prisma.$disconnect();
    logger.info("Server closed cleanly.");
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("unhandledRejection", (error) => {
  logger.error("Unhandled promise rejection", error);
});

process.on("uncaughtException", async (error) => {
  logger.error("Uncaught exception", error);
  await prisma.$disconnect();
  process.exit(1);
});
