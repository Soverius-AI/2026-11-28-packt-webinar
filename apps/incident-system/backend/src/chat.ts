import OpenAI from "openai";

export type ReplyToChat = (question: string) => Promise<{ message: string }>;

export function createChatReply(
  apiKey: string,
  model: string,
  baseURL = "https://openrouter.ai/api/v1",
): ReplyToChat {
  const client = new OpenAI({
    apiKey,
    baseURL,
    timeout: 30_000,
    maxRetries: 0,
  });

  return async (question) => {
    const completion = await client.chat.completions.create({
      model,
      messages: [{ role: "user", content: question }],
    });
    const message = completion.choices[0]?.message.content?.trim();
    if (!message) throw new Error("The model returned an empty reply.");

    return { message };
  };
}
