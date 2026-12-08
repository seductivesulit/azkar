# Live AI provider retest — 2026-12-08 (Malaysia)

Scope: observed tests on DESKTOP-Asus and the connected Cloudflare account. No production deployment or provider-routing changes were made.

| Provider | Model | Qualification result |
|---|---|---|
| Groq | openai/gpt-oss-20b | Existing authenticated AZKAR endpoint: knowledge, compliance, auditor all passed structural validation, six retrieved sources per persona. Existing auth and confirmation checks passed. |
| NVIDIA | nvidia/nemotron-3.5-lightning-30b-a3b | Revised synthetic fixture tool call and exact evidence return passed. Initial evidence-return probe failed; revised harness passed six offline tests and live two-step call (1177 ms + 3510 ms). |
| Cloudflare Workers AI | @cf/meta/llama-3.3-70b-instruct-fp8-fast | Authenticated live inference through connected account; exact expected result; serving model reported as @cf/meta/llama-3.3-70b-instruct-sd; 318 ms, 63 tokens, 3.1051645278930664 neurons. |
| Ollama | qwen3:4b | Two plain-text strict-output probes failed, including truncation; structured JSON retest with explicit /no_think and 384-token budget passed in 7895 ms. |
| Ollama embeddings | bge-m3:latest | Live embedding passed; 1024 dimensions; 5118 ms. |
| OpenRouter | Not qualified | Public model catalogue reachable: 471 models, 727 ms; no securely provisioned runtime credential found, so authenticated inference not verified. |

Groq usage: knowledge 2108 input / 1894 output tokens; compliance 2110 / 1418; auditor 2119 / 1664. These are functional checks, not clause-level correctness or security UAT. The revised specialist prompts on this branch have not been built or tested as part of the running app. No claim of production readiness is made. Credential values were not written into this repository.

Release gate: qualify OpenRouter with a rotated secret from the approved runtime secret store; qualify Cloudflare/NVIDIA through AZKAR's own authenticated routing and consent controls; test local structured generation with the actual AZKAR schema; run full build, security, citation, bilingual, tenant isolation, browser UAT and rollback verification before deploying.
