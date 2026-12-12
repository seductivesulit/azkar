export type Provider = "ollama" | "groq" | "nvidia" | "cloudflare" | "openrouter";
export type Capability = "chat" | "embedding" | "rerank" | "parse" | "speech" | "safety";
export type Workload =
  | "tutor"
  | "reasoning"
  | "synthesis"
  | "multilingual"
  | "embedding"
  | "rerank"
  | "parse"
  | "speech"
  | "safety"
  | "coding";
export type Classification =
  | "synthetic"
  | "public-approved"
  | "internal"
  | "confidential"
  | "restricted";
export type Model = {
  id: string;
  provider: Provider;
  capability: Capability;
  status: "evaluation" | "qualified" | "disabled";
  permittedData: readonly Classification[];
  requiresPaidBilling: boolean;
  contextWindow: number | null;
  maxOutputTokens: number;
  maxInputBytes: number;
  timeoutMs: number;
  neuronRates?: readonly [number, number];
  namespace?: string;
  dimensions?: number;
  reason?: string;
};
const synthetic = ["synthetic"] as const;
const local = ["synthetic", "public-approved", "internal", "confidential", "restricted"] as const;
const chat = (
  provider: Provider,
  id: string,
  contextWindow: number | null,
  neuronRates?: readonly [number, number],
): Model => ({
  id,
  provider,
  capability: "chat",
  status: "evaluation",
  permittedData: synthetic,
  requiresPaidBilling: false,
  contextWindow,
  maxOutputTokens: 384,
  maxInputBytes: 4096,
  timeoutMs: provider === "nvidia" ? 45000 : 20000,
  neuronRates,
});
const disabled = (
  provider: Provider,
  id: string,
  capability: Capability,
  reason: string,
  paid = false,
): Model => ({
  id,
  provider,
  capability,
  status: "disabled",
  permittedData: [],
  requiresPaidBilling: paid,
  contextWindow: null,
  maxOutputTokens: 0,
  maxInputBytes: 0,
  timeoutMs: 0,
  reason,
});
const retrieval = (
  provider: Provider,
  id: string,
  capability: "embedding" | "rerank",
  neuronRates?: readonly [number, number],
  namespace?: string,
  dimensions?: number,
): Model => ({
  id,
  provider,
  capability,
  status: "evaluation",
  permittedData: synthetic,
  requiresPaidBilling: false,
  contextWindow: null,
  maxOutputTokens: 0,
  maxInputBytes: 4096,
  timeoutMs: 20000,
  neuronRates,
  namespace,
  dimensions,
});
export const models: readonly Model[] = [
  {
    id: "qwen3:4b",
    provider: "ollama",
    capability: "chat",
    status: "qualified",
    permittedData: local,
    requiresPaidBilling: false,
    contextWindow: 4096,
    maxOutputTokens: 384,
    maxInputBytes: 8000,
    timeoutMs: 75000,
  },
  {
    id: "bge-m3:latest",
    provider: "ollama",
    capability: "embedding",
    status: "qualified",
    permittedData: local,
    requiresPaidBilling: false,
    contextWindow: null,
    maxOutputTokens: 0,
    maxInputBytes: 4096,
    timeoutMs: 30000,
    namespace: "private-bge-m3-v1",
    dimensions: 1024,
  },
  chat("groq", "openai/gpt-oss-20b", 131072),
  chat("groq", "openai/gpt-oss-120b", 131072),
  chat("groq", "qwen/qwen3.8-27b", null),
  chat("nvidia", "nvidia/nemotron-3.5-super-vl-120b-a12b", null),
  chat("nvidia", "moonshotai/kimi-k3.1-pro", null),
  chat("nvidia", "mistralai/mistral-large-4-1t-a52b", null),
  chat("nvidia", "nvidia/nemotron-3.5-bolt-e4b", null),
  chat("nvidia", "nvidia/nemotron-3.5-lightning-30b-a3b", null),
  chat("openrouter", "google/gemma-4-26b-a4b-it:free", null),
  chat("openrouter", "nvidia/nemotron-3-ultra-550b-a55b:free", null),
  chat("openrouter", "nvidia/nemotron-3.5-super-vl:free", null),
  chat("openrouter", "nvidia/nemotron-3.5-lightning:free", null),
  chat("cloudflare", "@cf/meta/llama-3.3-70b-instruct-fp8-fast", 24000, [27000, 206000]),
  chat("cloudflare", "@cf/qwen/qwen3.8-27b", 262144, [40909, 290909]),
  chat("cloudflare", "@cf/aisingapore/gemma-sea-lion-v4-27b-it", null, [31876, 50488]),
  retrieval("cloudflare", "@cf/baai/bge-m3", "embedding", [1075, 0], "public-cf-bge-m3-v1", 1024),
  retrieval("cloudflare", "@cf/baai/bge-reranker-base", "rerank", [283, 0]),
  retrieval(
    "nvidia",
    "nvidia/nemotron-3.5-embed-1b",
    "embedding",
    undefined,
    "eval-nemotron-embed-v1",
  ),
  retrieval("nvidia", "nvidia/nemotron-3.5-rerank-8b", "rerank"),
  disabled(
    "cloudflare",
    "@cf/deepseek-ai/deepseek-v4.1-flash-1017",
    "chat",
    "Paid-only; excluded from all chains",
    true,
  ),
  disabled(
    "cloudflare",
    "@cf/zai-org/glm-5.3",
    "chat",
    "Paid-only; excluded from all chains",
    true,
  ),
  disabled(
    "nvidia",
    "nvidia/nemotron-3.5-parse",
    "parse",
    "Hosted endpoint and image fixture qualification pending",
  ),
  disabled(
    "cloudflare",
    "@cf/moondream/moondream3.1-9B-A2B",
    "parse",
    "Vision extraction contract and cost qualification pending",
  ),
  disabled(
    "groq",
    "whisper-large-v3-turbo",
    "speech",
    "Audio-specific quota and consent contract pending",
  ),
  disabled(
    "cloudflare",
    "@cf/openai/whisper-large-v3-turbo",
    "speech",
    "Audio-specific quota and consent contract pending",
  ),
  disabled(
    "groq",
    "meta-llama/llama-prompt-guard-2-86m",
    "safety",
    "Classification adapter pending; not a privacy boundary",
  ),
  disabled(
    "nvidia",
    "minimaxai/minimax-m3.1-flash",
    "chat",
    "Tool execution qualification pending",
  ),
  disabled(
    "nvidia",
    "thinkingmachines/inkling-2-small",
    "chat",
    "Tool execution qualification pending",
  ),
];
export const chains: Readonly<Record<Workload, readonly string[]>> = {
  reasoning: [
    "nvidia/nemotron-3.5-super-vl-120b-a12b",
    "moonshotai/kimi-k3.1-pro",
    "openai/gpt-oss-120b",
    "google/gemma-4-26b-a4b-it:free",
    "nvidia/nemotron-3-ultra-550b-a55b:free",
    "qwen3:4b",
  ],
  synthesis: [
    "mistralai/mistral-large-4-1t-a52b",
    "nvidia/nemotron-3.5-super-vl-120b-a12b",
    "openai/gpt-oss-120b",
    "qwen3:4b",
  ],
  tutor: [
    "openai/gpt-oss-20b",
    "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    "@cf/qwen/qwen3.8-27b",
    "nvidia/nemotron-3.5-lightning-30b-a3b",
    "nvidia/nemotron-3.5-bolt-e4b",
    "google/gemma-4-26b-a4b-it:free",
    "nvidia/nemotron-3.5-lightning:free",
    "qwen3:4b",
  ],
  multilingual: [
    "qwen/qwen3.8-27b",
    "@cf/aisingapore/gemma-sea-lion-v4-27b-it",
    "@cf/qwen/qwen3.8-27b",
    "google/gemma-4-26b-a4b-it:free",
    "qwen3:4b",
  ],
  embedding: ["@cf/baai/bge-m3", "nvidia/nemotron-3.5-embed-1b", "bge-m3:latest"],
  rerank: ["@cf/baai/bge-reranker-base", "nvidia/nemotron-3.5-rerank-8b"],
  parse: [],
  speech: [],
  safety: [],
  coding: [],
};
export function modelById(id: string) {
  return models.find((m) => m.id === id);
}
export function capabilityFor(task: Workload): Capability {
  return task === "embedding" ||
    task === "rerank" ||
    task === "parse" ||
    task === "speech" ||
    task === "safety"
    ? task
    : "chat";
}
