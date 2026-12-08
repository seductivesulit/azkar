# NVIDIA agentic qualification: parallel tool calls and recovery
Date: 2026-12-08; hosted NVIDIA API Catalog endpoint; DESKTOP-Asus.
Scope: synthetic fixture only, no tenant data, no live MCP server, no production writes.
Model: nvidia/nemotron-3.5-lightning-30b-a3b.

## Reproduction
Run `node scripts/qualify-nvidia-parallel.mjs` with securely provisioned NVIDIA_API_KEY. Request: temperature 0, top_p 1, max_tokens 4096, stream false, tool_choice auto, parallel_tool_calls true, chat_template_kwargs.enable_thinking false. Five sequential trials, distinct fixture IDs. Each requires exactly two parallel calls, both matching tool results, a simulated invalid-ID error, one corrected retry with fresh call ID, exact final evidence, stop finish, and verified synthetic in-memory state.
Observed milliseconds (initial/recovery/final):
- 1: 976/678/513 PASS
- 2: 832/755/542 PASS
- 3: 727/661/531 PASS
- 4: 739/762/540 PASS
- 5: 740/775/620 PASS
15 completion requests, 5/5 gate PASS, process runtime 10.93 s, exit 0. This is an initial canary, not a reliability guarantee.

## Root-cause experiment
Run `node scripts/diagnose-nvidia-history.mjs`. Same first assistant message and tool result reused for each second-turn variant. Single observation per variant, all HTTP 200 with stop and no additional tool calls. Evidence presence is a weaker gate than exact output.
| Variant | Evidence present | ms |
|---|---|---:|
| Original (tools retained, tool_choice none, 1024 max tokens) | No | 732 |
| Remove tool_choice only | No | 809 |
| Remove tools and tool_choice | Yes | 626 |
| Add explicit final user instruction only | Yes | 1204 |
| Increase max_tokens to 4096 only | No | 1002 |
| Disable thinking only | Yes | 606 |
| Revised parameters but original ambiguous prompt/history | No | 641 |

Finding: original evidence-return failure reproduced. Request context and final-synthesis instructions matter; higher budget alone did not fix it. The exact stronger canary with explicit system contract passed all five runs, while the revised parameters alone did not resolve the original prompt. Do not claim backend parser fault or prove single causal variable; no serving logs/configuration available. Neither temperature zero nor a small successful sample guarantees determinism.

## Architecture decisions
- Actual Lightning vLLM documented parser pair: nemotron_v3 / qwen3_coder. NVIDIA hosted endpoint flags not controllable. Do not modify local NIM/Dynamo on this basis.
- MCP 2026-07-28 removes initialize handshake; use SDK-supported revised lifecycle and negotiated compatibility, not an invented config switch. Preserve original JSON Schema constraints; resolve refs or reject unsupported projections rather than silently stripping validation.
- Separate read-only tool phase and synthesis contract; enforce unique call IDs, complete tool result batches, allowlisted typed tools, bounded rounds and retries, time/size/cost caps; validate results and cite verified evidence. Do not persist reasoning traces or secrets.
- No real MCP transport, durable database state, streaming, tenant authorization, full citation validation or production load/failover was tested. This branch does not activate NVIDIA in the AZKAR application route or deploy production. Run independent authorization, evidence/citation, real MCP, load, and rollback qualification before release.
Sources:
https://docs.nvidia.com/nim/large-language-models/2.0.10/get-started/advanced/get-started-nemotron-3.5-lightning
https://docs.nvidia.com/aiq-blueprint/2.2.0/customization/configuration-reference.html
https://ts.sdk.modelcontextprotocol.io/v2/migration/support-2026-07-28
https://docs.nvidia.com/nemo/agent-toolkit/latest/resources/migration-guide.html
