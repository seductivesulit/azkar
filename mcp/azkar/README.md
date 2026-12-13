# AZKAR Enterprise MCP — v0.3.0 integration milestone

This is the local single-operator development release toward Enterprise MCP 1.0, not a production certification platform. The official TypeScript MCP SDK v2.5.0 replaces the hand-written transport for the new entry point. The earlier stdio service remains available for compatibility and regression testing.

## Install and qualify

Requires Node 22.13+ (SQLite built-in) and npm. From `mcp/azkar`:

    npm ci --no-audit --no-fund
    npm run build
    npm test
    npm start

The tests exercise all 55 candidate profiles, persistent assessment revisions, freeze-for-review, N/A handling, dossier export, source authorization and integrity, the official SDK client with app resource and prompt, and the internal HTTP applicant/reviewer workflow. Build artifacts and databases are excluded from version control.

## Capabilities

- Nine certification schemes, 55 provisional category profiles, 171 authored scheme controls and 12 lifecycle controls; no automatic verified legal eligibility.
- 25 MCP tools: ten legacy assessment utilities; nine persistent workspace tools; three controlled corpus tools; three authored scheme learning tools.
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

## Internal live test (localhost, synthetic data only)

Build and test first, then launch from the MCP directory on Windows:

    npm ci --no-audit --no-fund
    npm run build
    npm test
    .\start-internal.ps1 -CorpusDirectory "C:\path\to\authorized\corpus"

Open http://127.0.0.1:3274/ on the host PC. No firewall or tunnel changes are required. The launcher refuses an occupied port and verifies a loopback-only listener. It prints only the account file location, not passwords. Accounts are generated locally in the OS user app-data directory under AZKAR-MCP-UAT/internal-test-accounts.json. Two isolated fixture tenants each have applicant and reviewer accounts. Do not reuse credentials or enter genuine company information. The local server uses short-lived in-memory sessions, strict same-origin POST checks, explicit role checks, separate SQLite tenant files and training-only reviewer decisions. This is not production OAuth, enterprise identity, or a public MCP endpoint.

UAT flow: applicant creates scope, records synthetic text evidence, saves the matching evidence ID in the control response, responds to all controls, submits for review. Reviewer inspects evidence and records supported/gap/applicability-review decisions. Applicant can record new retest evidence on a reviewed gap and submit root cause and action. Reviewer records effectiveness. Independent decisions are training outcomes, never certification awards. Dossiers include training review, evidence hashes and event history. The Academy includes nine authored orientation lessons, 45 knowledge questions, definitions, comparisons, process maps, scenario decision branches, checklists and private attempt history. These are not a fully validated 996-topic curriculum or a formal competency award.

Optional real Chromium qualification (Windows, isolated temporary browser profile):

    $env:AZKAR_UAT_BROWSER = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
    node browser-test.mjs

The test produces ignored desktop/mobile screenshots under dist and never uses the real browser profile. Browser test is separate from CI's HTTP checks. Source text remains disabled in the internal test. No real applicant documents are required. The broader production gates above remain open.


## Five-gate internal readiness workflow

The authenticated localhost workspace now exposes **Gates (Blocking Conditions)** on each assessment. Unlike the standalone stateless MCP screening response, the internal workspace derives training gate states from persistent assessment, evidence, review and CAPA data.

- Source: inspect actual local source bytes against manifest SHA-256 and sizes without exporting the text. The inventory includes MPPHM 2020, MHMS, amendment/circular research and applicable standards; missing/uncertain sources remain visible. An independent synthetic reconciliation review must acknowledge actual legal limitations. Missing core files, tampered or excluded sources prevent clearance. Source changes invalidate gate attestations.
- Site: every candidate control must have an intact independently supported response or a reviewed gap with effective CAPA and intact retest evidence. Unknown/N/A remains unresolved; no self-exclusion.
- System/category: compare the candidate management system, category/activity, application and route. Correct scope using a successor assessment, preserving the original record. No declarations or approvals carry over automatically. Foreign/unresolved routes retain HAS candidate controls conservatively.
- Route: distinguish Malaysian domestic, direct international manufacturing (five published product schemes, Malaysian-registered applicant and HAS), foreign-body recognition and foreign abattoir referral. Actual recognition and authority approval remain external. The authority-referral route cannot be marked resolved.
- NCR: require every control to be independently resolved, a reviewed explicit zero reported blocking NCR count, and fresh NCR closure evidence following a positive blocking count. A declared zero alone is insufficient.

Applicant records gate-specific synthetic evidence; reviewer selects the evidence and records the decision and rationale against the submitted snapshot. All gate events are retained in the dossier. A corrected assessment supersedes its predecessor and prevents further edits to the old record. Source review must be repeated after relevant source changes.

`INTERNAL_TRAINING_GATES_RESOLVED` means the synthetic workflow is complete; `verifiedLegalCompliance` is always false and `legalReleaseBlocked` is always true in this UAT environment. Standalone MCP screening continues to hold for independent review; these authenticated gate actions are intentionally not exposed through its single-operator tool surface.

Source references: JAKIM international manufacturing announcement (effective 1 Jan 2024), Halal Malaysia circular register, MyIHAB recognition service, Standards Malaysia MySOL catalogue. The 2026 amended manual's official annex and licensed full standards require independent operative-source reconciliation. No source text is exported to the browser.

Run `node gate-test.mjs` for end-to-end synthetic acceptance; it is included in `npm test`.
