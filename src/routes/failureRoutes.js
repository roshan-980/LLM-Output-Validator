import { Router } from "express";
import { getFailures } from "../controllers/failureController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/", asyncHandler(getFailures));

export default router;
