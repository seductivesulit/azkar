import { jsonRequest, chatResult, type Requester } from "./http";
import type { Model } from "../registry/model-registry";
export async function groqChat(
  m: Model,
  key: string,
  system: string,
  user: string,
  request?: Requester,
  structured = false,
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
        ...(structured
          ? {
              reasoning_effort: "low",
              response_format: {
                type: "json_schema",
                json_schema: {
                  name: "azkar_operational",
                  strict: true,
                  schema: {
                    type: "object",
                    properties: {
                      guidance: { type: "string" },
                      references: { type: "array", items: { type: "integer" } },
                    },
                    required: ["guidance", "references"],
                    additionalProperties: false,
                  },
                },
              },
            }
          : {}),
        stream: false,
      },
      m.timeoutMs,
      request,
    ),
  );
}
