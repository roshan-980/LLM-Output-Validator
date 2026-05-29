import { Router } from "express";
import { createValidatedCall } from "../controllers/callController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { callValidator } from "../validators/callValidator.js";

const router = Router();

router.post("/", validateRequest(callValidator), asyncHandler(createValidatedCall));

export default router;
