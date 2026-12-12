/** Exact-extract verification; deliberately does not claim semantic or legal entailment. */
export type ClaimEvidence = { number: number; text: string };
export type Extract = { reference: number; quote: string };
export function verifyExtracts(value: unknown, evidence: readonly ClaimEvidence[]): Extract[] {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).length !== 1
  )
    throw Error("AI_CLAIM_FORMAT");
  const raw = (value as { extracts?: unknown }).extracts;
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 3) throw Error("AI_CLAIM_FORMAT");
  const used = new Set<string>();
  return raw.map((v: unknown) => {
    if (!v || typeof v !== "object" || Array.isArray(v) || Object.keys(v).length !== 2)
      throw Error("AI_CLAIM_FORMAT");
    const { reference, quote } = v as Extract;
    const source = evidence.find((e) => e.number === reference);
    if (
      !Number.isInteger(reference) ||
      !source ||
      typeof quote !== "string" ||
      quote.length < 20 ||
      quote.length > 600 ||
      !source.text.includes(quote) ||
      used.has(reference + ":" + quote)
    )
      throw Error("AI_UNSUPPORTED_CLAIM");
    used.add(reference + ":" + quote);
    return { reference, quote };
  });
}
export const extractSchema = {
  type: "object",
  properties: {
    extracts: {
      type: "array",
      items: {
        type: "object",
        properties: { reference: { type: "integer" }, quote: { type: "string" } },
        required: ["reference", "quote"],
        additionalProperties: false,
      },
    },
  },
  required: ["extracts"],
  additionalProperties: false,
};
