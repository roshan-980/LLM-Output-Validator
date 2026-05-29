import { randomUUID } from "crypto";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { logger } from "../config/logger.js";
import { schemaService } from "./schemaService.js";
import { openRouterService } from "./openRouterService.js";
import { buildZodSchema } from "../utils/zodSchemaBuilder.js";
import { parseJsonSafely } from "../utils/jsonParser.js";
import { estimateTokens } from "../utils/tokenEstimator.js";

const MAX_ATTEMPTS = 3;

export const llmService = {
  async callWithValidation({ schemaId, schemaName, prompt, model }) {
    const startedAt = Date.now();
    const startedAtDate = new Date();
    const requestId = randomUUID();
    const selectedModel = model || env.openRouterModel;
    const schemaRecord = await schemaService.findByIdOrName({ schemaId, schemaName });
    const validator = buildZodSchema(schemaRecord.schemaJson);
    const messages = buildInitialMessages(schemaRecord.schemaJson, prompt);

    let rawResponse = "";
    let parsedOutput = null;
    let validationErrors = null;
    let isValid = false;
    let attemptsUsed = 0;
    let estimatedCompletionTokens = 0;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      attemptsUsed = attempt;

      try {
        const completion = await openRouterService.chatCompletion({
          model: selectedModel,
          messages
        });

        rawResponse = completion.choices?.[0]?.message?.content || "";
        estimatedCompletionTokens += estimateTokens(rawResponse);

        const parsed = parseJsonSafely(rawResponse);
        if (!parsed.ok) {
          validationErrors = [{ message: parsed.error }];
          await logFailure({ schemaId: schemaRecord.id, attempt, errorType: "JSON_PARSE_ERROR", message: parsed.error, rawResponse, validationErrors });
          messages.push(buildCorrectionMessage(rawResponse, `Return valid JSON only. JSON parse error: ${parsed.error}`));
          continue;
        }

        parsedOutput = parsed.data;
        const validation = validator.safeParse(parsedOutput);
        if (validation.success) {
          parsedOutput = validation.data;
          validationErrors = null;
          isValid = true;
          break;
        }

        validationErrors = validation.error.issues;
        await logFailure({
          schemaId: schemaRecord.id,
          attempt,
          errorType: "SCHEMA_VALIDATION_ERROR",
          message: "LLM output did not match schema",
          rawResponse,
          validationErrors
        });

        messages.push(buildCorrectionMessage(rawResponse, `Fix these validation issues: ${JSON.stringify(validationErrors)}`));
      } catch (error) {
        const message = error.response?.data?.error?.message || error.message;
        validationErrors = [{ message }];
        await logFailure({ schemaId: schemaRecord.id, attempt, errorType: "OPENROUTER_ERROR", message, rawResponse, validationErrors });
        logger.error("OpenRouter call failed", { message, requestId, attempt });
      }
    }

    const latencyMs = Date.now() - startedAt;
    const estimatedPromptTokens = estimateTokens(messages.map((message) => message.content).join("\n"));

    const callLog = await prisma.callLog.create({
      data: {
        requestId,
        schemaId: schemaRecord.id,
        model: selectedModel,
        prompt,
        rawResponse,
        parsedOutput,
        isValid,
        retries: Math.max(0, attemptsUsed - 1),
        latencyMs,
        estimatedPromptTokens,
        estimatedCompletionTokens
      }
    });

    await prisma.failureLog.updateMany({
      where: {
        schemaId: schemaRecord.id,
        callLogId: null,
        createdAt: { gte: startedAtDate }
      },
      data: { callLogId: callLog.id }
    });

    return {
      requestId,
      schemaId: schemaRecord.id,
      schemaName: schemaRecord.name,
      model: selectedModel,
      isValid,
      output: parsedOutput,
      validationErrors,
      rawResponse,
      retries: Math.max(0, attemptsUsed - 1),
      latencyMs,
      estimatedTokens: {
        prompt: estimatedPromptTokens,
        completion: estimatedCompletionTokens,
        total: estimatedPromptTokens + estimatedCompletionTokens
      }
    };
  }
};

const buildInitialMessages = (schemaJson, prompt) => [
  {
    role: "system",
    content: [
      "You are a strict JSON API.",
      "Return only a JSON object with no markdown or commentary.",
      "The output must match this JSON schema exactly:",
      JSON.stringify(schemaJson)
    ].join("\n")
  },
  { role: "user", content: prompt }
];

const buildCorrectionMessage = (badResponse, instruction) => ({
  role: "user",
  content: [
    "Your previous response was invalid:",
    badResponse || "(empty response)",
    instruction,
    "Try again. Return only corrected JSON."
  ].join("\n")
});

const logFailure = async (data) => {
  await prisma.failureLog.create({ data });
};
