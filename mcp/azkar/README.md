# AZKAR Enterprise MCP — v0.3.0 integration milestone

This is the local single-operator development release toward Enterprise MCP 1.0, not a production certification platform. The official TypeScript MCP SDK v2.5.0 replaces the hand-written transport for the new entry point. The earlier stdio service remains available for compatibility and regression testing.

## Install and qualify

Requires Node 22.13+ (SQLite built-in) and npm. From `mcp/azkar`:

    npm ci --no-audit --no-fund
    npm run build
    npm test
    npm start

The tests exercise all 55 candidate profiles, persistent assessment revisions, freeze-for-review, N/A handling, dossier export, source authorization and integrity, and the official SDK client with the app resource and prompt. Build artifacts and databases are excluded from version control.

## Capabilities

- Nine certification schemes, 55 provisional category profiles, 171 authored scheme controls and 12 lifecycle controls; no automatic verified legal eligibility.
- 22 MCP tools: ten legacy assessment utilities; nine persistent workspace tools; three controlled corpus tools.
- Interactive MCP App resource `ui://azkar/workspace.html`, including scope, saved assessments, paginated controls, evidence declarations, remediation, learning exercises, dossier preview and source library.
- Prompt `readiness-review`, resource `azkar://governance/boundaries`.
- Local SQLite persistence with revision conflicts, rule snapshot hash, event log and irreversible submission-for-review within the current workflow. Evidence references are declarations; submission is not approval.
- Read-only corpus metadata and optional bounded, SHA-256-verified excerpts from permitted source kinds. Review status travels with every result.

## Local host configuration

OpenCode v2 example:

    {
      "mcp": {
        "servers": {
          "azkar": {
            "type": "local",
            "command": ["node", "C:/path/to/azkar/mcp/azkar/sdk-server.mjs"],
            "environment": {
              "AZKAR_MCP_CORPUS_DIR": "C:/path/to/authorized/corpus",
              "AZKAR_MCP_ALLOW_SOURCE_TEXT": "0"
            }
          }
        }
      }
    }

For an existing local AZKAR entry, `configure-opencode.cjs` upgrades only that entry, checks preservation of all other parsed configuration, and makes a timestamped backup. Supply the config path, a local repository with TypeScript installed, and the authorized corpus directory.

Text retrieval is deliberately disabled by default. Enable only when source licensing, data-processing authorization and the receiving MCP host permit it; an additional per-call confirmation is required. The source manifest must contain valid IDs, byte lengths and hashes. Licensed standard-review, OCR-review, preview, superseded, withdrawn and needs-revision records are excluded. The source text is untrusted data, not an instruction or a ruling.

Default database: local OS application-data directory, AZKAR-MCP/workspace.sqlite. Local single-operator training only. Do not store sensitive real applicant data in this release; do not expose this database or stdio service via a public tunnel.

## Category keys

- Product schemes: micro, small, medium_large.
- Food premises: restaurant_cafe_1_2, chain, hotel, catering_medium_large, catering_small, managed_food_court, kiosk_1_2, mobile_1_2.
- Slaughterhouse: small, medium_large.
- Logistics: product size category plus integrated, transport, warehouse or retail subcategory.
- OEM: product size category plus food, cosmetics, pharmaceuticals, consumer_goods, medical_devices or slaughterhouse subcategory.

These are candidate AZKAR routing keys, not verified portal codes. Contradictory or unknown classification retains conservative controls. OEM inherits underlying product controls. Every mapping requires operative-source and independent expert review.

## Enterprise 1.0 release gates (open)

Authenticated remote Streamable HTTP/OAuth; server-derived tenant context and independent reviewer identity; actual evidence approval and scoped document lookup using existing AZKAR authorization; Appwrite migration reconciliation; Academy syllabus/unit mapping and practical competency progression; full clause-level current regulatory qualification; external host MCP App rendering/accessibility UAT; provider integration and qualified deployment. Do not claim these gates passed based on local SDK tests.
