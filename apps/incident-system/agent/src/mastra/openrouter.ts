import { createOpenAI } from "@ai-sdk/openai";

export const DEFAULT_OPENROUTER_MODEL = "google/gemini-3.8-flash";

export function getOpenRouterModel(
  apiKey: string | undefined,
  model: string,
): ReturnType<ReturnType<typeof createOpenAI>["chat"]> {
  return createOpenAI({
    name: "openrouter",
    baseURL: "https://openrouter.ai/api/v1",
    ...(apiKey === undefined ? {} : { apiKey }),
  }).chat(model);
}
