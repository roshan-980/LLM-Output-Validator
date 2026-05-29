import { Router } from "express";
import { createSchema, getSchemas } from "../controllers/schemaController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { createSchemaValidator } from "../validators/schemaValidator.js";

const router = Router();

router.post("/", validateRequest(createSchemaValidator), asyncHandler(createSchema));
router.get("/", asyncHandler(getSchemas));

export default router;
