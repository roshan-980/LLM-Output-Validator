import { prisma } from "../config/prisma.js";

export const metricsService = {
  async getOverview() {
    const [totalSchemas, totalCalls, validCalls, failedCalls, recentFailures, latency] = await Promise.all([
      prisma.schemaRegistry.count(),
      prisma.callLog.count(),
      prisma.callLog.count({ where: { isValid: true } }),
      prisma.callLog.count({ where: { isValid: false } }),
      prisma.failureLog.count(),
      prisma.callLog.aggregate({ _avg: { latencyMs: true }, _sum: { estimatedPromptTokens: true, estimatedCompletionTokens: true } })
    ]);

    return {
      totalSchemas,
      totalCalls,
      validCalls,
      failedCalls,
      validationSuccessRate: totalCalls ? Number(((validCalls / totalCalls) * 100).toFixed(2)) : 0,
      totalFailureEvents: recentFailures,
      averageLatencyMs: Math.round(latency._avg.latencyMs || 0),
      estimatedTokens: {
        prompt: latency._sum.estimatedPromptTokens || 0,
        completion: latency._sum.estimatedCompletionTokens || 0,
        total: (latency._sum.estimatedPromptTokens || 0) + (latency._sum.estimatedCompletionTokens || 0)
      }
    };
  }
};
