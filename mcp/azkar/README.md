# AZKAR native MCP — v0.2.0

Independent local stdio service, no paid APIs or external dependencies. Node 20.9+; protocol compatibility target 2025-11-25, 2025-06-18 and 2025-03-26. This is a limited implementation, not a full MCP conformance claim. No public HTTP endpoint, database access, OAuth or live AI integration is enabled.

From repository root:

    node mcp/azkar/test.mjs
    node mcp/azkar/stdio.mjs

Example OpenCode MCP configuration (merge into existing config; replace the absolute path):

    { "mcp": { "azkar": { "type": "local", "command": ["node", "C:/path/to/azkar/mcp/azkar/stdio.mjs"], "enabled": true } } }

Ten tools: start_readiness_assessment, resolve_applicable_requirements, score_readiness_assessment, explain_requirement, generate_learning_pathway, generate_capa_plan, search_regulatory_sources, evaluate_material_evidence, run_mock_recall, calculate_renewal_dates.

Nine schemes expand to 55 candidate category/subcategory profiles, 171 scheme-specific controls and 12 shared lifecycle controls. Category matching supplies a provisional baseline system; missing or conflicting classification retains the conservative HAS control union. No turnover-only assignment or verified legal eligibility. All candidate controls remain in denominator even with N/A. Evidence IDs are references only, not proof. Every assessment holds for independent review. The public-source metadata is not the licensed knowledge corpus; Academy unit IDs are candidate links to verify. Renewal comparisons require caller-supplied confirmed dates, not invented statutory windows. Material screening never authorizes release. No user evidence is persisted or transmitted externally.

Integration gates before production: verify current operative requirements and exact scheme categories, validate Academy unit IDs; add authenticated streamable HTTP using official SDK and existing AZKAR authorization, server-derived tenant context and role checks; integrate existing evidence store and private corpus under read-only permissions; verify Appwrite migration status rather than assuming migration; independent regulatory review, SDK conformance tests, cross-tenant negative tests and authenticated live UAT. Do not expose stdio through a public tunnel.

## Category and subcategory keys (v0.2)

- Product schemes: `micro`, `small`, `medium_large`.
- Food premises: `restaurant_cafe_1_2`, `chain`, `hotel`, `catering_medium_large`, `catering_small`, `managed_food_court`, `kiosk_1_2`, `mobile_1_2`.
- Slaughterhouse: `small`, `medium_large`.
- Logistics: product size categories plus `subcategory` = `integrated`, `transport`, `warehouse`, `retail`.
- OEM: product size categories plus `subcategory` = `food`, `cosmetics`, `pharmaceuticals`, `consumer_goods`, `medical_devices`, `slaughterhouse`.

These are AZKAR candidate routing keys derived from the Academy baseline, not official portal codes. Each detailed control contains an expected evidence record, owner, practical challenge, provisional source locator and candidate learning link. OEM inherits the underlying product controls. Unknown category/subcategory retains the conservative union. Exact scheme eligibility, staffing, applicable standards and amendments require authorized reconciliation. No private documents are embedded.
