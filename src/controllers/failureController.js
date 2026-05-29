import { failureService } from "../services/failureService.js";

export const getFailures = async (req, res) => {
  const failures = await failureService.findRecent(req.query);
  res.json({ success: true, data: failures });
};
