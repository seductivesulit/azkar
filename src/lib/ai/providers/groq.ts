import { jsonRequest, chatResult, type Requester } from "./http";
import type { Model } from "../registry/model-registry";
export async function groqChat(
  m: Model,
  key: string,
  system: string,
  user: string,
  request?: Requester,
) {
  return chatResult(
    await jsonRequest(
      "https://api.groq.com/openai/v1/chat/completions",
      key,
      {
        model: m.id,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        max_completion_tokens: m.maxOutputTokens,
        temperature: 0.1,
        stream: false,
      },
      m.timeoutMs,
      request,
    ),
  );
}
