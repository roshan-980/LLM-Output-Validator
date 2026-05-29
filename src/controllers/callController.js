import { llmService } from "../services/llmService.js";

export const createValidatedCall = async (req, res) => {
  const result = await llmService.callWithValidation(req.body);
  res.status(result.isValid ? 200 : 422).json({ success: result.isValid, data: result });
};
