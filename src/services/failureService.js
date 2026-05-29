import { prisma } from "../config/prisma.js";

export const failureService = {
  async findRecent(query = {}) {
    const limit = Math.min(Number(query.limit || 50), 100);

    return prisma.failureLog.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        schema: { select: { id: true, name: true } },
        callLog: { select: { requestId: true, model: true, isValid: true, latencyMs: true } }
      }
    });
  }
};
