# AZKAR native MCP — v0.1.0

Independent local stdio service, no paid APIs or external dependencies. Node 20.9+; protocol compatibility target 2025-11-25, 2025-06-18 and 2025-03-26. This is a limited implementation, not a full MCP conformance claim. No public HTTP endpoint, database access, OAuth or live AI integration is enabled.

From repository root:

    node mcp/azkar/test.mjs
    node mcp/azkar/stdio.mjs

Example OpenCode MCP configuration (merge into existing config; replace the absolute path):

    { "mcp": { "azkar": { "type": "local", "command": ["node", "C:/path/to/azkar/mcp/azkar/stdio.mjs"], "enabled": true } } }

Ten tools: start_readiness_assessment, resolve_applicable_requirements, score_readiness_assessment, explain_requirement, generate_learning_pathway, generate_capa_plan, search_regulatory_sources, evaluate_material_evidence, run_mock_recall, calculate_renewal_dates.

Nine scheme labels route to candidate sector controls, not validated legal eligibility. Caller declares the management system; no turnover-only assignment. All candidate controls remain in denominator even with N/A. Evidence IDs are references only, not proof. Every assessment holds for independent review. The public-source metadata is not the licensed knowledge corpus; Academy unit IDs are candidate links to verify. Renewal comparisons require caller-supplied confirmed dates, not invented statutory windows. Material screening never authorizes release. No user evidence is persisted or transmitted externally.

Integration gates before production: verify current operative requirements and exact scheme categories, validate Academy unit IDs; add authenticated streamable HTTP using official SDK and existing AZKAR authorization, server-derived tenant context and role checks; integrate existing evidence store and private corpus under read-only permissions; verify Appwrite migration status rather than assuming migration; independent regulatory review, SDK conformance tests, cross-tenant negative tests and authenticated live UAT. Do not expose stdio through a public tunnel.
