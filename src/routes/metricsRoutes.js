import { Router } from "express";
import { getMetrics } from "../controllers/metricsController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/", asyncHandler(getMetrics));

export default router;
