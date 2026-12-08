export type AiProcessingMode="retrieval"|"ollama"|"groq"|"hybrid";
type Environment=Readonly<Record<string,string|undefined>>;
/** Resolve actual permitted processing on the server, never from client input. */
export function resolveAiProcessingMode(env:Environment):AiProcessingMode{
 if(env.AZKAR_AI_PROVIDER==="hybrid")return "hybrid";
 if(env.AZKAR_AI_PROVIDER==="ollama"&&!env.VERCEL)return "ollama";
 if(env.AZKAR_AI_PROVIDER==="groq"&&env.AZKAR_ENABLE_GROQ==="1"&&Boolean(env.GROQ_API_KEY))return "hybrid";
 return "retrieval";
}
/** Explicit hosted consent cannot be substituted by local-processing consent.
 * Keep compatibility with previously confirmed clients in local modes. */
export function processingConfirmed(mode:AiProcessingMode,body:{confirmProcessing?:unknown;confirmExternal?:unknown}):boolean{
 return mode==="groq"?body.confirmExternal===true:body.confirmProcessing===true||body.confirmExternal===true;
}
