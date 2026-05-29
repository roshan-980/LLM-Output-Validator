import axios from "axios";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const openRouterService = {
  async chatCompletion({ model, messages }) {
    const placeholderKeys = new Set(["your_api_key_here", "your_openrouter_api_key"]);

    if (!env.openRouterApiKey || placeholderKeys.has(env.openRouterApiKey)) {
      throw new AppError("OPENROUTER_API_KEY is not configured", 500);
    }

    const response = await axios.post(
      `${env.openRouterBaseUrl}/chat/completions`,
      {
        model,
        messages,
        temperature: 0.2,
        response_format: { type: "json_object" }
      },
      {
        headers: {
          Authorization: `Bearer ${env.openRouterApiKey}`,
          "HTTP-Referer": env.appUrl,
          "X-Title": "LLM Output Validator & Schema Enforcer",
          "Content-Type": "application/json"
        },
        timeout: 60000
      }
    );

    return response.data;
  }
};
