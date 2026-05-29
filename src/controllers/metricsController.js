import { metricsService } from "../services/metricsService.js";

export const getMetrics = async (req, res) => {
  const metrics = await metricsService.getOverview();
  res.json({ success: true, data: metrics });
};
